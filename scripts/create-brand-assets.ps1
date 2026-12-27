Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$res = Join-Path $root 'android/app/src/main/res'
$store = Join-Path $root 'store-assets'
New-Item -ItemType Directory -Force -Path $store | Out-Null

function Draw-SpendWiseMark($graphics, [float]$left, [float]$top, [float]$size) {
    $saved = $graphics.Save()
    $graphics.TranslateTransform($left, $top)
    $graphics.ScaleTransform(($size / 108), ($size / 108))
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.StartFigure()
    $path.AddLine(70,34,44,34)
    $path.AddBezier(44,34,38,34,35,38,35,44)
    $path.AddLine(35,44,35,50)
    $path.AddBezier(35,50,35,56,39,58,44,59)
    $path.AddLine(44,59,60,61)
    $path.AddBezier(60,61,64,62,64,69,59,69)
    $path.AddLine(59,69,36,69)
    $path.AddLine(36,69,36,76)
    $path.AddLine(36,76,61,76)
    $path.AddBezier(61,76,68,76,71,72,71,66)
    $path.AddLine(71,66,71,61)
    $path.AddBezier(71,61,71,55,67,53,62,52)
    $path.AddLine(62,52,46,50)
    $path.AddBezier(46,50,42,49,42,42,47,42)
    $path.AddLine(47,42,70,42)
    $path.CloseFigure()
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#0E1116'))
    $graphics.FillPath($brush, $path)
    $brush.Dispose()
    $path.Dispose()
    $graphics.Restore($saved)
}

function Save-SpendWiseIcon([string]$file, [int]$size, [bool]$transparent) {
    $bitmap = New-Object System.Drawing.Bitmap($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    if ($transparent) { $graphics.Clear([System.Drawing.Color]::Transparent) }
    else { $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#C6F432')) }
    Draw-SpendWiseMark $graphics 0 0 $size
    $bitmap.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
}

foreach ($file in Get-ChildItem -LiteralPath $res -Recurse -File -Filter 'ic_launcher*.png') {
    $sizeImage = [System.Drawing.Image]::FromFile($file.FullName)
    $size = $sizeImage.Width
    $sizeImage.Dispose()
    Save-SpendWiseIcon $file.FullName $size ($file.Name -eq 'ic_launcher_foreground.png')
}
Save-SpendWiseIcon (Join-Path $store 'icon-512.png') 512 $false

foreach ($file in Get-ChildItem -LiteralPath $res -Recurse -File -Filter 'splash.png') {
    $original = [System.Drawing.Image]::FromFile($file.FullName)
    $width = $original.Width
    $height = $original.Height
    $original.Dispose()
    $bitmap = New-Object System.Drawing.Bitmap($width, $height)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#C6F432'))
    $size = [float]([Math]::Min($width, $height) * 0.35)
    Draw-SpendWiseMark $graphics (($width-$size)/2) (($height-$size)/2) $size
    $bitmap.Save($file.FullName, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
}
