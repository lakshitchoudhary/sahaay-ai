$ErrorActionPreference = 'Stop'
$voice = Join-Path $PSScriptRoot 'voice'
function Get-VerifiedAsset($Url, $Path, $Digest) {
    Invoke-WebRequest -Uri $Url -OutFile $Path
    if ((Get-FileHash -LiteralPath $Path).Hash -ne $Digest) {
        throw "File integrity check failed for $Path"
    }
}
$temp = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
$archive = Join-Path $temp.FullName 'whisper.zip'
$model = Join-Path $temp.FullName 'tiny.bin'
Get-VerifiedAsset 'https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip' $archive 'ECCA07B277D943E9B9F4712856A144B857271A6B333104E511E1988E80DB582B'
Get-VerifiedAsset 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin' $model 'BE07E048E1E599AD46341C8D2A135645097A538221678B7ACDD1B1919C6E1B21'
Expand-Archive -LiteralPath $archive -DestinationPath $voice -Force
Move-Item -LiteralPath $model -Destination (Join-Path $voice 'tiny.bin') -Force
Remove-Item -LiteralPath $archive
Remove-Item -LiteralPath $temp.FullName
