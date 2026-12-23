param([Parameter(Mandatory)]$s,[Parameter(Mandatory)]$b)
Set-Location $PSScriptRoot
python embed.py
if($LASTEXITCODE){throw "embed failed"}
foreach($unit in 'blake3','blake3_dispatch','blake3_portable'){
 & "$b/clang.exe" -target x86_64-unknown-freebsd12 -isystem "$s/target/include" -fPIC -fno-plt -fno-stack-protector -femulated-tls -O2 -DBLAKE3_NO_SSE2 -DBLAKE3_NO_SSE41 -DBLAKE3_NO_AVX2 -DBLAKE3_NO_AVX512 -DBLAKE3_USE_NEON=0 -c "b3/$unit.c" -o "$unit.o"
 if($LASTEXITCODE){throw "BLAKE3 failed"}
}
& "$b/clang.exe" -target x86_64-unknown-freebsd12 -isystem "$s/target/include" -fPIC -fno-plt -fno-stack-protector -femulated-tls -O2 -Wall -Werror -c main.c -o main.o; if($LASTEXITCODE -eq 0){& "$b\lld.exe" -flavor gnu -m elf_x86_64 -pie -T "$s/ldscripts/elf_x86_64.x" --eh-frame-hdr -z max-page-size=0x4000 --hash-style=gnu -L "$s/target/lib" "$s/target/lib/crt1.o" main.o blake3.o blake3_dispatch.o blake3_portable.o -lc -lkernel_web -lSceLibcInternal -lSceNet -lSceSystemService -lSceUserService -o LOKIX.elf}
if($LASTEXITCODE){throw "build failed"}
