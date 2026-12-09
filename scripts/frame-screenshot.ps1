param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputPath,
  [int]$CanvasWidth = 1672,
  [int]$CanvasHeight = 941,
  [int]$Pad = 72,
  [int]$TitleBar = 36,
  [int]$Radius = 18
)

Add-Type -AssemblyName System.Drawing

function New-RoundedRect([int]$x, [int]$y, [int]$w, [int]$h, [int]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddArc($x, $y, $r, $r, 180, 90) | Out-Null
  $path.AddArc($x + $w - $r, $y, $r, $r, 270, 90) | Out-Null
  $path.AddArc($x + $w - $r, $y + $h - $r, $r, $r, 0, 90) | Out-Null
  $path.AddArc($x, $y + $h - $r, $r, $r, 90, 90) | Out-Null
  $path.CloseFigure()
  return $path
}

$src = [System.Drawing.Image]::FromFile((Resolve-Path $InputPath))
$canvas = New-Object System.Drawing.Bitmap $CanvasWidth, $CanvasHeight
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# Soft charcoal gradient background (portfolio style)
$bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush (
  (New-Object System.Drawing.Point 0, 0),
  (New-Object System.Drawing.Point $CanvasWidth, $CanvasHeight),
  [System.Drawing.Color]::FromArgb(255, 28, 32, 40),
  [System.Drawing.Color]::FromArgb(255, 18, 20, 26)
)
$g.FillRectangle($bg, 0, 0, $CanvasWidth, $CanvasHeight)

$innerW = $CanvasWidth - (2 * $Pad)
$innerH = $CanvasHeight - (2 * $Pad)
$winX = $Pad
$winY = $Pad
$winPath = New-RoundedRect $winX $winY $innerW $innerH $Radius

# Soft shadow
for ($i = 8; $i -ge 1; $i--) {
  $alpha = [int](10 + ($i * 2))
  $shadowBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb($alpha, 0, 0, 0))
  $shadow = New-RoundedRect ($winX + 4) ($winY + 8 + $i) $innerW $innerH $Radius
  $g.FillPath($shadowBrush, $shadow)
  $shadow.Dispose()
  $shadowBrush.Dispose()
}

$chrome = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 36, 40, 48))
$g.FillPath($chrome, $winPath)

# Traffic lights
$lights = @(
  [System.Drawing.Color]::FromArgb(255, 255, 95, 86),
  [System.Drawing.Color]::FromArgb(255, 255, 189, 46),
  [System.Drawing.Color]::FromArgb(255, 39, 201, 63)
)
$lx = $winX + 16
$ly = $winY + 12
foreach ($c in $lights) {
  $brush = New-Object System.Drawing.SolidBrush $c
  $g.FillEllipse($brush, $lx, $ly, 12, 12)
  $brush.Dispose()
  $lx += 20
}

# Content area
$contentX = $winX + 1
$contentY = $winY + $TitleBar
$contentW = $innerW - 2
$contentH = $innerH - $TitleBar - 1
$contentPath = New-RoundedRect $contentX $contentY $contentW $contentH 12
$g.SetClip($contentPath)

# Cover-fit the source into the content rect, top-aligned so page headers stay visible
$scale = [Math]::Max($contentW / [double]$src.Width, $contentH / [double]$src.Height)
$drawW = [int]($src.Width * $scale)
$drawH = [int]($src.Height * $scale)
$drawX = $contentX + [int](($contentW - $drawW) / 2)
$drawY = $contentY
$g.DrawImage($src, $drawX, $drawY, $drawW, $drawH)
$g.ResetClip()

$dir = Split-Path -Parent $OutputPath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
$canvas.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)

$g.Dispose(); $canvas.Dispose(); $src.Dispose(); $bg.Dispose(); $chrome.Dispose(); $winPath.Dispose(); $contentPath.Dispose()
Write-Output "WROTE $OutputPath"
