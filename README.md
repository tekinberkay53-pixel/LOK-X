# LOKIX 0.9.6

## Kullanım

Önce açık olan eski sürümde Hizmeti durdur seçeneğini kullanın. Payload Manager üzerinden yeni ELF dosyasını çalıştırın. Başlıkta 0.9.6 görünmelidir.

Yama kurulumu, PS5 dizinlerinde görülen PPSA kodlarını listeler. Özel yaması bulunmayan oyunlar ortak menü sözlüğüyle listelenebilir. Bu sözlük kısmi çeviri sağlar. Oyun dosyalarına erişilemiyorsa oyunu açıp ana menüde bırakın ve Oyunları yeniden tara düğmesini kullanın.

Kütüphane, yedi gömülü dil paketini ve /data/lokix/dil_dosyalari/ içindeki uyumlu dosyaları listeler. Oyun kurulu olmasa da paket listede kalır. Aynı oyun ve dil için klasördeki dosya önceliklidir. PPSA11111.csv Türkçe, PPSA11111.ar.csv Arapça örneğidir. Kütüphane kartı oyun uyumluluğunu garanti etmez.

Günlük /data/lokix/logs/lokix.log dosyasındadır. Yama çıktıları /data/homebrew/backports/ altında oyun koduna göre ayrılır. Mevcut çıktılar korunur.

## 🎮 Desteklenen Oyunlar / Supported Games

| Oyun / Game | Dil / Language |
|---|---|
| Phantom Blade Zero | 🇹🇷 Türkçe / Turkish |
| GYLT | 🇹🇷 Türkçe / Turkish |
| LEGO Batman: Legacy of the Dark Knight | 🇹🇷 Türkçe / Turkish |
| It Takes Two | 🇹🇷 Türkçe / Turkish |
| Avowed | 🇹🇷 Türkçe / Turkish |

### 🇹🇷 Türkçe

Desteklenen oyunların listesi yeni güncellemelerle genişletilecektir. Kullanıcılar kendi çeviri sözlüklerini ekleyerek desteklenen oyunları farklı dillere çevirebilirler.

### 🇬🇧 English

The list of supported games will expand with future updates. Users can add their own translation dictionaries to translate supported games into different languages.

**🚧 More games coming soon / Yakında daha fazla oyun!**

## Derleme

Windows PowerShell, Python 3, ps5-payload-sdk ve FreeBSD x86_64 hedefini destekleyen clang.exe ile lld.exe gerekir. SDK ve derleyiciler arşive dahil değildir. Testte Clang 10, Python 3.13 ve isteğe bağlı arayüz testinde Node.js 24 kullanıldı. SDK kökünde target/include, target/lib ve ldscripts/elf_x86_64.x bulunmalıdır.

Arşivi açın ve build.ps1 bulunan dizinde aşağıdaki komutu kendi SDK ve LLVM yollarınızla çalıştırın.

    .\build.ps1 -s 'C:\SDK\ps5-payload-sdk' -b 'C:\LLVM\bin'

LOKIX.elf aynı dizinde oluşur. Derleme sonrasında arayüz testlerini şu komutlarla çalıştırabilirsiniz.

    node library-test.js
    node flow.js
    node matrix.js

## Kaynaklar

main.c yerel hizmeti, source.h dosya taramasını, dict.h sözlükleri, pak.h ve pair.h çıktı yazımını yönetir. index.html arayüzü ve oyunlara özel okuma kodunu içerir. repack.js ve LOKIX.svg derleme sırasında eklenir. embed.py arayüzü ve data klasöründeki sözlükleri derlemeye hazırlar. b3 dizini BLAKE3 kaynaklarını ve lisanslarını içerir.


## 0.9.6-AES

Dil paketleri ELF içine gömülmez; /data/lokix/dil_dosyalari/ içine konur. AES anahtarları aynı klasörde aes_keys.txt dosyasındadır (her satır PPSA00000=0x<64 hex>). Bu kaynak, 0.9.6 kaynağına ELF arayüzü aktarılarak hazırlandı ve henüz PS5 SDK ile derlenmedi.
