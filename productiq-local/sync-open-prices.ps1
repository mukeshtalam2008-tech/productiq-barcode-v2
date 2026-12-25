param(
  [string]$CatalogPath = (Join-Path $PSScriptRoot 'catalog.json'),
  [string]$PricesExportPath = '',
  [string]$LocationsExportPath = ''
)

$ErrorActionPreference = 'Stop'
$tempRoot = Join-Path ([IO.Path]::GetTempPath()) ('productiq-open-prices-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tempRoot | Out-Null

try {
  $pricesFile = Join-Path $tempRoot 'prices.jsonl.gz'
  $locationsFile = Join-Path $tempRoot 'locations.jsonl.gz'
  if ($PricesExportPath) { $pricesFile = (Resolve-Path -LiteralPath $PricesExportPath).Path }
  else { Invoke-WebRequest -Uri 'https://prices.openfoodfacts.org/data/prices.jsonl.gz' -OutFile $pricesFile }
  if ($LocationsExportPath) { $locationsFile = (Resolve-Path -LiteralPath $LocationsExportPath).Path }
  else { Invoke-WebRequest -Uri 'https://prices.openfoodfacts.org/data/locations.jsonl.gz' -OutFile $locationsFile }

  $catalog = Get-Content -LiteralPath $CatalogPath -Raw -Encoding UTF8 | ConvertFrom-Json
  $knownCodes = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
  foreach ($property in $catalog.PSObject.Properties) {
    [void]$knownCodes.Add($property.Name)
    if ($property.Value.priceSource -in @('Open Prices', 'ProductIQ estimate')) {
      foreach ($field in @('price', 'priceCurrency', 'priceDate', 'priceLocation', 'priceSource', 'priceIsEstimate', 'priceNote')) { [void]$property.Value.PSObject.Properties.Remove($field) }
    }
  }

  $locations = @{}
  $stream = [IO.File]::OpenRead($locationsFile)
  $gzip = [IO.Compression.GZipStream]::new($stream, [IO.Compression.CompressionMode]::Decompress)
  $reader = [IO.StreamReader]::new($gzip)
  try {
    while ($line = $reader.ReadLine()) {
      $location = $line | ConvertFrom-Json
      $label = @($location.osm_name, $location.osm_address_city, $location.osm_address_country) | Where-Object { $_ } | Select-Object -Unique
      if ($location.id -and $label.Count) { $locations[[string]$location.id] = $label -join ', ' }
    }
  } finally { $reader.Dispose(); $gzip.Dispose(); $stream.Dispose() }

  $latest = @{}
  $stream = [IO.File]::OpenRead($pricesFile)
  $gzip = [IO.Compression.GZipStream]::new($stream, [IO.Compression.CompressionMode]::Decompress)
  $reader = [IO.StreamReader]::new($gzip)
  try {
    while ($line = $reader.ReadLine()) {
      $report = $line | ConvertFrom-Json
      $code = [string]$report.product_code
      if ($report.type -ne 'PRODUCT' -or -not $code -or -not $knownCodes.Contains($code) -or $null -ne $report.duplicate_of) { continue }
      $amount = [decimal]0
      if (-not [decimal]::TryParse([string]$report.price, [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$amount)) { continue }
      $old = $latest[$code]
      if ($old -and ([string]$report.date -lt [string]$old.date -or ([string]$report.date -eq [string]$old.date -and [string]$report.updated -le [string]$old.updated))) { continue }
      $latest[$code] = $report
    }
  } finally { $reader.Dispose(); $gzip.Dispose(); $stream.Dispose() }

  foreach ($code in $latest.Keys) {
    $report = $latest[$code]
    $product = $catalog.PSObject.Properties[$code].Value
    $product | Add-Member -NotePropertyName price -NotePropertyValue (([decimal]$report.price).ToString('0.##', [Globalization.CultureInfo]::InvariantCulture)) -Force
    $product | Add-Member -NotePropertyName priceCurrency -NotePropertyValue ([string]$report.currency) -Force
    $product | Add-Member -NotePropertyName priceDate -NotePropertyValue ([string]$report.date) -Force
    $product | Add-Member -NotePropertyName priceLocation -NotePropertyValue ([string]$locations[[string]$report.location_id]) -Force
    $product | Add-Member -NotePropertyName priceSource -NotePropertyValue 'Open Prices' -Force
  }

  $estimatedCount = 0
  foreach ($property in $catalog.PSObject.Properties) {
    $product = $property.Value
    if (-not [string]::IsNullOrWhiteSpace([string]$product.price)) { continue }

    $description = ('{0} {1} {2}' -f $product.category, $product.name, $product.brand).ToLowerInvariant()
    $rate = 22.0
    $isLiquid = $false
    switch -Regex ($description) {
      'water' { $rate = 3.0; $isLiquid = $true; break }
      '(oil|ghee)' { $rate = 18.0; $isLiquid = $true; break }
      '(milk|dairy|curd|yogurt|yoghurt|butter|lassi)' { $rate = 7.0; $isLiquid = $true; break }
      '(cola|soda|soft drink|carbonated|sparkling drink)' { $rate = 5.0; $isLiquid = $true; break }
      '(juice|nectar|beverage|energy drink|tea|coffee)' { $rate = 11.0; $isLiquid = $true; break }
      '(spice|masala|turmeric|cumin|pepper|chilli)' { $rate = 60.0; break }
      '(chocolate|candy|toffee|sweet|dessert)' { $rate = 55.0; break }
      '(biscuit|cookie|cracker)' { $rate = 18.0; break }
      '(rice|atta|wheat|flour|dal|lentil|pulse|grain|oat|pasta)' { $rate = 10.0; break }
      '(shampoo|soap|toothpaste|deodorant|skincare|personal care)' { $rate = 35.0; break }
      '(detergent|cleaner|washing liquid)' { $rate = 16.0; $isLiquid = $true; break }
      '(chips|namkeen|fryum|snack|crisp)' { $rate = 24.0; break }
      '(cereal|muesli|corn flakes)' { $rate = 25.0; break }
    }

    $sizeText = '{0} {1}' -f $product.quantity, $product.name
    $multiPack = [regex]::Match($sizeText, '(?i)(\d+)\s*[xX\u00D7]\s*(\d+(?:[.,]\d+)?)\s*(kg|kgs?|g|gm|gms|ml|millilit(?:er|re)s?|l|ltr|lit(?:er|re)s?)\b')
    $singlePack = [regex]::Match($sizeText, '(?i)(\d+(?:[.,]\d+)?)\s*(kg|kgs?|g|gm|gms|ml|millilit(?:er|re)s?|l|ltr|lit(?:er|re)s?)\b')
    $size = 100.0
    $hasSize = $false
    $unit = ''
    if ($multiPack.Success) {
      $size = [double]::Parse($multiPack.Groups[1].Value, [Globalization.CultureInfo]::InvariantCulture) * [double]::Parse($multiPack.Groups[2].Value.Replace(',', '.'), [Globalization.CultureInfo]::InvariantCulture)
      $unit = $multiPack.Groups[3].Value.ToLowerInvariant()
      $hasSize = $true
    } elseif ($singlePack.Success) {
      $size = [double]::Parse($singlePack.Groups[1].Value.Replace(',', '.'), [Globalization.CultureInfo]::InvariantCulture)
      $unit = $singlePack.Groups[2].Value.ToLowerInvariant()
      $hasSize = $true
    }
    if ($unit -match '^(kg|kgs|kilo|kilogram|kilograms|l|ltr|liter|liters|litre|litres)$') { $size *= 1000 }
    $rawEstimate = $rate * $size / 100
    $roundedEstimate = [Math]::Max(5, [Math]::Round($rawEstimate / 5, 0, [MidpointRounding]::AwayFromZero) * 5)
    $product | Add-Member -NotePropertyName price -NotePropertyValue ([string]([int]$roundedEstimate)) -Force
    $product | Add-Member -NotePropertyName priceCurrency -NotePropertyValue 'INR' -Force
    $product | Add-Member -NotePropertyName priceIsEstimate -NotePropertyValue $true -Force
    $product | Add-Member -NotePropertyName priceSource -NotePropertyValue 'ProductIQ estimate' -Force
    $note = if ($hasSize) { 'Indicative India estimate from product type and listed pack size; not a store quote.' } else { 'Indicative India estimate from product type; pack size unavailable, so a 100 g/ml pack was assumed. Not a store quote.' }
    $product | Add-Member -NotePropertyName priceNote -NotePropertyValue $note -Force
    $estimatedCount++
  }

  $json = $catalog | ConvertTo-Json -Depth 40 -Compress
  [IO.File]::WriteAllText($CatalogPath, $json, [Text.UTF8Encoding]::new($false))
  Write-Output ('Matched ' + $latest.Count.ToString('N0') + ' products with public reports and estimated ' + $estimatedCount.ToString('N0') + ' products without one.')
} finally {
  Remove-Item -LiteralPath $tempRoot -Recurse -Force -ErrorAction SilentlyContinue
}
