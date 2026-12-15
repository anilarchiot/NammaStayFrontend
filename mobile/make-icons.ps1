# Renders the TheNammaStay launcher icons (navy tile, cream house, green accent) into the Android res folders.
Add-Type -AssemblyName System.Drawing
$res = Join-Path $PSScriptRoot 'android\app\src\main\res'
$navy = [Drawing.Color]::FromArgb(10, 18, 48); $navy2 = [Drawing.Color]::FromArgb(26, 41, 96)
$cream = [Drawing.Color]::FromArgb(251, 243, 222); $green = [Drawing.Color]::FromArgb(47, 191, 136)

function Draw-Glyph($g, [float]$s) {
  # Glyph is drawn inside the central 60% so it survives adaptive-icon masks.
  $u = $s * 0.60 / 100.0; $ox = $s * 0.20; $oy = $s * 0.20
  $pt = { param($x, $y) New-Object Drawing.PointF(($ox + $x * $u), ($oy + $y * $u)) }
  $pen = New-Object Drawing.Pen($cream, [float](7 * $u)); $pen.LineJoin = 'Round'; $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
  $g.DrawLines($pen, @((& $pt 8 50), (& $pt 50 14), (& $pt 92 50)))
  $g.DrawLines($pen, @((& $pt 18 44), (& $pt 18 88), (& $pt 82 88), (& $pt 82 44)))
  $gp = New-Object Drawing.Pen($green, [float](9 * $u)); $gp.LineJoin = 'Round'; $gp.StartCap = 'Round'; $gp.EndCap = 'Round'
  $g.DrawLines($gp, @((& $pt 36 78), (& $pt 36 52), (& $pt 64 78), (& $pt 64 52)))
  $g.FillEllipse((New-Object Drawing.SolidBrush($green)), [float]($ox + 74 * $u), [float]($oy + 6 * $u), [float](12 * $u), [float](12 * $u))
}

function New-Icon([int]$size, [string]$kind) {
  $bmp = New-Object Drawing.Bitmap($size, $size, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [Drawing.Graphics]::FromImage($bmp); $g.SmoothingMode = 'AntiAlias'; $g.Clear([Drawing.Color]::Transparent)
  if ($kind -ne 'fg') {
    $rect = New-Object Drawing.RectangleF(0, 0, $size, $size)
    $br = New-Object Drawing.Drawing2D.LinearGradientBrush($rect, $navy2, $navy, 60.0)
    if ($kind -eq 'round') { $g.FillEllipse($br, 0, 0, $size - 1, $size - 1) }
    else {
      $r = $size * 0.22; $gp = New-Object Drawing.Drawing2D.GraphicsPath
      $gp.AddArc(0, 0, $r * 2, $r * 2, 180, 90); $gp.AddArc($size - $r * 2 - 1, 0, $r * 2, $r * 2, 270, 90)
      $gp.AddArc($size - $r * 2 - 1, $size - $r * 2 - 1, $r * 2, $r * 2, 0, 90); $gp.AddArc(0, $size - $r * 2 - 1, $r * 2, $r * 2, 90, 90); $gp.CloseFigure()
      $g.FillPath($br, $gp)
    }
  }
  Draw-Glyph $g $size
  $g.Dispose(); return $bmp
}

$sizes = @{ mdpi = 48; hdpi = 72; xhdpi = 96; xxhdpi = 144; xxxhdpi = 192 }
foreach ($d in $sizes.Keys) {
  $s = $sizes[$d]; $dir = Join-Path $res "mipmap-$d"
  (New-Icon $s 'square').Save((Join-Path $dir 'ic_launcher.png'), [Drawing.Imaging.ImageFormat]::Png)
  (New-Icon $s 'round').Save((Join-Path $dir 'ic_launcher_round.png'), [Drawing.Imaging.ImageFormat]::Png)
  (New-Icon ([int]($s * 108 / 48)) 'fg').Save((Join-Path $dir 'ic_launcher_foreground.png'), [Drawing.Imaging.ImageFormat]::Png)
}
(New-Icon 1024 'square').Save((Join-Path $PSScriptRoot 'icon-1024.png'), [Drawing.Imaging.ImageFormat]::Png)
Set-Content (Join-Path $res 'values\ic_launcher_background.xml') '<?xml version="1.0" encoding="utf-8"?><resources><color name="ic_launcher_background">#0A1230</color></resources>'
'icons done'
