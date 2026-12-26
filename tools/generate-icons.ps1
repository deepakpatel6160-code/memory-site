Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
function Write-MemoryIcon {
    param([int]$Size, [string]$Name)
    $scale = 2
    $large = [System.Drawing.Bitmap]::new($Size * $scale, $Size * $scale)
    $graphics = [System.Drawing.Graphics]::FromImage($large)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#2A1336'))
    $graphics.ScaleTransform(($Size * $scale / 192.0), ($Size * $scale / 192.0))
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.StartFigure()
    $path.AddBezier(96,151,42,114,49,58,76,54)
    $path.AddBezier(76,54,86,52,93,58,96,66)
    $path.AddBezier(96,66,100,58,107,52,117,54)
    $path.AddBezier(117,54,144,58,151,114,96,151)
    $path.CloseFigure()
    $pen = [System.Drawing.Pen]::new([System.Drawing.ColorTranslator]::FromHtml('#FF8FB1'), 9)
    $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $graphics.DrawPath($pen, $path)
    $graphics.Dispose()
    $small = [System.Drawing.Bitmap]::new($Size, $Size)
    $resize = [System.Drawing.Graphics]::FromImage($small)
    $resize.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $resize.DrawImage($large, 0, 0, $Size, $Size)
    $resize.Dispose()
    $small.Save((Join-Path $root $Name), [System.Drawing.Imaging.ImageFormat]::Png)
    $small.Dispose()
    $large.Dispose()
    $pen.Dispose()
    $path.Dispose()
}
Write-MemoryIcon 192 'icon-192.png'
Write-MemoryIcon 512 'icon-512.png'
Write-MemoryIcon 180 'apple-touch-icon.png'
