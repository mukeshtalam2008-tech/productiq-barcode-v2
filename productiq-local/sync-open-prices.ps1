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
    if ($property.Value.priceSource -eq 'Open Prices') {
      foreach ($field in @('price', 'priceCurrency', 'priceDate', 'priceLocation', 'priceSource')) { [void]$property.Value.PSObject.Properties.Remove($field) }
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

  $json = $catalog | ConvertTo-Json -Depth 40 -Compress
  [IO.File]::WriteAllText($CatalogPath, $json, [Text.UTF8Encoding]::new($false))
  Write-Output ('Matched ' + $latest.Count.ToString('N0') + ' catalog products with public price reports. ' + ($knownCodes.Count - $latest.Count).ToString('N0') + ' have no matching report.')
} finally {
  Remove-Item -LiteralPath $tempRoot -Recurse -Force -ErrorAction SilentlyContinue
}
