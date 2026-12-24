# LOKIX | PS5 Game Translation Tool

![LOKIX](LOKIX.svg)

**Metni çıkar. Çevir. Yamala. Kendi dilinde oyna.**

![Platform](https://img.shields.io/badge/Platform-PlayStation%205-003791?style=for-the-badge)
![Language](https://img.shields.io/badge/Language-C-A8B9CC?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Active-success?style=for-the-badge)
![Price](https://img.shields.io/badge/Price-Free-brightgreen?style=for-the-badge)

[🌐 Resmî Web Sitesi](https://lokix.pages.dev/) | [📥 İndir](https://github.com/tekinberkay53-pixel/LOK-X/releases) | [🐞 Hata Bildir](https://github.com/tekinberkay53-pixel/LOK-X/issues)

**🇹🇷 Türkçe | 🇬🇧 English (Below)**

---

# 🇹🇷 Türkçe

## LOKIX Nedir?

LOKIX, jailbreak'li PlayStation 5 konsolları için geliştirilmiş bir oyun yerelleştirme ve otomatik yama oluşturma aracıdır.

Oyun metinlerini doğrudan konsol üzerinden çıkarmanıza, düzenlemenize, hazır çeviri dosyalarını indirmenize ve desteklenen oyunlara çeviri uygulamanıza olanak sağlar.

Desteklenen oyunlarda bilgisayar üzerinden manuel paketleme işlemlerine ihtiyaç duyulmaz. Tüm işlemler PS5 üzerinde, LOKIX'in kendi web tabanlı kullanıcı arayüzü aracılığıyla gerçekleştirilir.

LOKIX'in temel amacı, oyunların dil engelini ortadan kaldırmak ve oyuncuların sevdikleri oyunları kendi dillerinde oynayabilmelerini sağlamaktır.

## 🚀 Özellikler

- **Otomatik oyun tarama:** PS5 üzerinde kurulu oyunları, oyun adlarını ve PPSA kodlarını otomatik tespit eder.
- **Akıllı metin keşfi:** Oyun arşivlerini analiz ederek İngilizce metin kaynaklarını bulur.
- **CSV dışa aktarma:** Oyun metinlerini düzenlenebilir çeviri dosyalarına dönüştürür.
- **Otomatik metin eşleştirme:** GUID, ID, HASH, NAMESPACE ve kaynak metin üzerinden eşleştirme yapar.
- **Otomatik yama oluşturma:** Çeviri dosyalarını desteklenen oyun formatlarına uygular.
- **Backport sistemi:** Orijinal oyun dosyalarını değiştirmeden ayrı yama dosyaları oluşturur.
- **Online kütüphane:** Hazır çeviri dosyalarını doğrudan GitHub üzerinden indirir.
- **Dinamik oyun kataloğu:** Oyun isimlerini ve mevcut kapak görsellerini gösterir.
- **Font kontrolü:** Türkçe karakter uyumluluğunu kontrol eder.
- **Karakter sadeleştirme:** Gerektiğinde Türkçe karakterleri uyumlu karakterlere dönüştürür.
- **Dosya doğrulama:** Oluşturulan dosyaları yeniden okuyarak kontrol eder.
- **Güvenli işlem:** Desteklenmeyen dosya yapılarına müdahale etmez.
- **Teşhis sistemi:** Başarısız işlemler için ayrıntılı log dosyaları oluşturur.
- **Çoklu dil arayüzü:** Türkçe ve İngilizce kullanıcı arayüzü.
- **Çevirmen desteği:** Orijinal çevirmen kredilerini korur.

## ⚙️ Desteklenen Oyun Motorları

| Oyun Motoru | Dosya Formatları | Destek Durumu |
|---|---|---|
| Unreal Engine 4 | PAK, LOCRES, UASSET | Destekleniyor |
| Unreal Engine 5 | PAK, UCAS, UTOC, LOCRES | Destekleniyor |
| Unity | UnityFS, ASSETS, TextAsset, MonoBehaviour | Destekleniyor |
| RE Engine | PAK, MSG | Destekleniyor |
| MT Framework | ARC, GMD | Destekleniyor |
| Anvil / AnvilNext | FORGE v31 | Kısmi destek |
| Asura | ASR_EN, HTXT | Destekleniyor |
| IW Engine | Oyuna özel gömülü yama | Sınırlı destek |
| RAGE | Oyuna özel gömülü yama | Sınırlı destek |
| Decima | — | Henüz desteklenmiyor |

### Sıkıştırma ve Dosya İşleme

- LZ4
- LZMA
- Zlib
- Zstandard
- Oodle Kraken
- Uygun anahtar mevcut olduğunda AES şifreli Unreal Engine arşivleri
- Unity TextAsset ve MonoBehaviour
- Unity UITextTable
- Pixel Crushers Dialogue System
- Languages.arch
- Unreal Engine LOCRES ve desteklenen metin tabloları
- Capcom MSG ve GMD

Bir oyun motorunun desteklenmesi, o motorla geliştirilmiş bütün oyunların desteklendiği anlamına gelmez. Oyunlara ve sürümlere göre dosya yapıları farklılık gösterebilir.

## 🎮 Oyun Kütüphanesi

Aliens: Dark Descent
Assassin's Creed Shadows
Atomfall
Avowed
Banishers: Ghosts of New Eden
Beast of Reincarnation
Black Myth Wukong
Borderlands 4
Call of Duty MW4
Clair Obscur: Expedition 33
Clive Barker's Hellraiser: Revival
Code Vein 2
Cult of the Lamb
Darwin's Paradox
Dave the Diver
Dispatch
Dragon Quest I & II HD-2D Remake
Dragon's Dogma 2
Final Fantasy VII Rebirth
Final Fantasy VII Remake Intergrade
Five Nights at Freddy's: Security Breach
Forever Ago
Gothic 1 Remake
Grounded 2
GYLT
Hela: of Mice & Magic
Hi-Fi Rush
High On Life
High On Life 2
It Takes Two
Kena: Bridge of Spirits
LEGO Batman
Little Nightmares
Little Nightmares 2 Enhanced Edition
Little Nightmares III
Lost Soul Aside
Mafia: The Old Country
Mandragora: Whispers of the Witch Tree
Marsupilami 2: Salsa Palombia
Metal Gear Solid Delta: Snake Eater
Mortal Shell 2
Onimusha: Way of the Sword
Phantom Blade Zero
PRAGMATA
REANIMAL
Resident Evil 3
Resident Evil 4
Resident Evil 7 biohazard
Resident Evil Requiem
Road 96
Silent Hill 2
Silent Hill f
Split Fiction
Tainted Grail: The Fall of Avalon
The Elder Scrolls IV: Oblivion Remastered
The First Berserker: Khazan
The Midnight Walk
The Outer Worlds 2
WUCHANG: Fallen Feathers

### Gömülü Yamalar

**Call of Duty MW4**

- Motor: IW Engine
- Çeviri: Batrakov83, musa, BlackboxPS
- Yalnızca uyumlu oyun sürümlerinde kullanılmalıdır.

**Grand Theft Auto VI**

- Motor: RAGE
- Desteklenen sürüm: v01.002.001
- Çeviri: vicdum (MIT)
- v01.003.001 desteği planlanmaktadır.

\* Deneysel: Çeviri sözlüğü hazırdır ancak PS5 oyun dosyalarıyla uyumluluğu henüz doğrulanmamıştır.

Kütüphanede bulunmayan oyunlar da desteklenen dosya yapılarını kullanmaları durumunda analiz edilebilir ve yamalanabilir.

## 📥 Kurulum ve Kullanım

1. Releases bölümünden güncel `LOKIX.elf` dosyasını indirin.
2. Payload Manager aracılığıyla PS5 konsolunuza gönderin.
3. LOKIX'i çalıştırın ve kullanıcı arayüzünü açın.
4. Çevirmek istediğiniz oyunu ana menüsünde açık bırakın.
5. LOKIX üzerinden oyunu seçin.
6. **Analiz Et** seçeneğini kullanın.
7. Hazır çeviriyi kütüphaneden indirin veya **CSV Çıkar** seçeneğiyle kendi çevirinizi hazırlayın.
8. **Yama Oluştur** seçeneğini kullanın.
9. Paketleme ve doğrulama işlemlerinin tamamlanmasını bekleyin.
10. Oyunu kapatıp yeniden başlatın.

**Artık oyununuzu kendi dilinizde oynayabilirsiniz!**

## 📄 Çeviri Dosyası Formatı

LOKIX, standart CSV çeviri dosyalarını destekler.

```csv
source,target
"New Game","Yeni Oyun"
"Continue","Devam Et"
"Settings","Ayarlar"
"Inventory","Envanter"
"Quest Completed","Görev Tamamlandı"
```

Gelişmiş çeviri dosyalarında GUID, ID, HASH ve NAMESPACE gibi metin tanımlayıcıları da kullanılabilir.

Metin tanımlayıcıları bulunmadığında LOKIX otomatik eşleştirme gerçekleştirebilir.

## 🛡️ Dosya Güvenliği

LOKIX'in en önemli geliştirme ilkelerinden biri orijinal oyun dosyalarının korunmasıdır.

Oluşturulan yama dosyaları aşağıdaki backport dizinine yazılır:

```
/data/homebrew/backports/
```

- Orijinal oyun dosyalarının üzerine yazılmaz.
- Desteklenmeyen arşiv yapıları değiştirilmez.
- Gerekli anahtarı bulunmayan şifreli arşivler atlanır.
- Oluşturulan dosyalar yeniden okunarak doğrulanır.
- Çevirmen imzaları ve kredileri korunur.

## ⚠️ Bilinen Sınırlamalar

- Anahtarı bulunmayan şifreli arşivler.
- Oodle Mermaid, Selkie ve Leviathan sıkıştırma biçimleri.
- Bazı oyunlara özgü özel arşiv yapıları.
- Çoğu UASSET dosyasındaki karmaşık metin yapıları.
- İngilizce dışındaki kaynak diller.
- Decima oyun motoru.

Uyumluluk oyun sürümüne, arşiv yapısına ve kullanılan sıkıştırma yöntemine göre değişebilir.

## 🔧 Hata Bildirimi

Bir oyun analiz edilemiyor veya yama oluşturulamıyorsa aşağıdaki log dosyasını GitHub Issues üzerinden paylaşabilirsiniz:

```
/data/lokix/logs/lokix.log
```

Hata bildiriminizde oyun adı, PPSA kodu, oyun sürümü ve LOKIX sürümünü belirtmeniz geliştirme sürecine yardımcı olacaktır.

## 🤝 Katkıda Bulunun

LOKIX topluluk katkılarına açıktır.

- Yeni çeviri sözlükleri
- Oyun kapak görselleri
- Oyun uyumluluk testleri
- Yeni dosya formatları
- Oyun motoru desteği
- Hata bildirimleri
- Kaynak kod geliştirmeleri

Katkıda bulunmadan önce ilgili içerikleri paylaşma hakkına sahip olduğunuzdan emin olun. Orijinal çevirmenlerin emeğine ve kredilerine saygı gösterin.

## ⭐ Projeyi Destekleyin

LOKIX'i beğendiyseniz GitHub üzerinden yıldız vererek projeye destek olabilirsiniz.

LOKIX ücretsizdir.

**Üyelik yok. Zorunlu yorum yok. Tek tıkla indirme.**

---

# 🇬🇧 English

## What is LOKIX?

LOKIX is a native game localization and automated patch creation tool developed for jailbroken PlayStation 5 consoles.

It allows users to extract game texts, edit translation dictionaries, download existing translations and apply localized patches directly on their PS5.

Supported games do not require a manual PC-based repacking workflow. All processing is performed on the console through LOKIX's built-in web interface.

The primary goal of LOKIX is to remove language barriers and allow players to enjoy their favorite games in their own language.

## 🚀 Features

- Automatic detection of installed games and PPSA identifiers.
- Intelligent discovery of English localization resources.
- Editable CSV text extraction.
- GUID, ID, HASH and NAMESPACE-based text matching.
- Automatic source text matching.
- Automated translation patch creation.
- Backport-based patching.
- Preservation of original game files.
- Online translation library powered by GitHub.
- Dynamic game catalog and cover images.
- Turkish character and font compatibility detection.
- Automatic character simplification.
- Post-write file verification.
- Safe handling of unsupported archives.
- Diagnostic logging.
- Turkish and English user interface.
- Preservation of original translator credits.

## ⚙️ Supported Game Engines

| Game Engine | File Formats | Status |
|---|---|---|
| Unreal Engine 4 | PAK, LOCRES, UASSET | Supported |
| Unreal Engine 5 | PAK, UCAS, UTOC, LOCRES | Supported |
| Unity | UnityFS, ASSETS, TextAsset, MonoBehaviour | Supported |
| RE Engine | PAK, MSG | Supported |
| MT Framework | ARC, GMD | Supported |
| Anvil / AnvilNext | FORGE v31 | Partial |
| Asura | ASR_EN, HTXT | Supported |
| IW Engine | Game-specific embedded patch | Limited |
| RAGE | Game-specific embedded patch | Limited |
| Decima | — | Not supported yet |

Supported compression technologies include LZ4, LZMA, zlib, Zstandard and Oodle Kraken.

Encrypted Unreal Engine archives can be processed when the appropriate key is available.

Engine support does not guarantee compatibility with every game. Archive structures and localization formats may vary between games and versions.

## 🎮 Game Library

The complete game library is listed in the Turkish section above.

LOKIX provides translation dictionaries for numerous Unreal Engine, Unity, RE Engine, Anvil and Asura titles, as well as game-specific embedded patches.

Games marked with an asterisk are experimental. Their translation dictionaries are available, but compatibility with PS5 game files has not yet been verified.

Games outside the library may also be compatible if they use supported archive and localization formats.

## 📥 Installation & Usage

1. Download the latest `LOKIX.elf` from the Releases section.
2. Send the payload to your PS5 using Payload Manager.
3. Launch LOKIX and open its web interface.
4. Keep the target game open at its main menu.
5. Select the game in LOKIX.
6. Start the analysis.
7. Download an existing translation or export the game texts as CSV.
8. Select **Create Patch**.
9. Wait for processing and verification to complete.
10. Restart the game.

**Enjoy your game in your own language!**

## 📄 Translation Dictionary Format

LOKIX supports standard CSV translation dictionaries.

```csv
source,target
"New Game","Yeni Oyun"
"Continue","Devam Et"
"Settings","Ayarlar"
```

Advanced dictionaries may contain GUID, ID, HASH and NAMESPACE fields.

Automatic source text matching is available when explicit identifiers are missing.

## 🛡️ File Safety

LOKIX is designed to preserve original game files.

Generated patches are stored under:

```
/data/homebrew/backports/
```

- Original game files are not overwritten.
- Unsupported archive structures are left untouched.
- Encrypted archives without the required key are skipped.
- Generated files are verified after writing.
- Original translator credits are preserved.

## ⚠️ Known Limitations

- Encrypted archives without the required key.
- Oodle Mermaid, Selkie and Leviathan compression.
- Game-specific proprietary archive structures.
- Complex text structures in many UASSET files.
- Source languages other than English.
- Decima Engine.

Compatibility depends on the game version, archive structure and compression method.

Embedded patches for Call of Duty MW4 and Grand Theft Auto VI are intended for supported game versions and offline use only.

## 🔧 Bug Reports

If you encounter an error, please submit the following diagnostic log through GitHub Issues:

```
/data/lokix/logs/lokix.log
```

Include the game name, PPSA identifier, game version and LOKIX version in your report.

## 🤝 Contributing

Community contributions are welcome.

- Translation dictionaries
- Game cover images
- Compatibility testing
- New archive formats
- Game engine support
- Bug reports
- Source code improvements

Please respect original translators and ensure that you have permission to distribute contributed content.

## ⭐ Support the Project

If you enjoy using LOKIX, consider giving this repository a star.

LOKIX is free to use.

**No registration. No mandatory comments. One-click downloads.**

---

## Disclaimer

LOKIX is an independent homebrew project intended for game localization and personal use with legally obtained games.

LOKIX is not affiliated with Sony Interactive Entertainment, PlayStation or any game publisher.

All trademarks, game names and original game assets belong to their respective owners.

Use only compatible game versions. Users are responsible for complying with applicable laws and platform terms.

---

**LOKIX — Beyond Language Barriers.**

**Developed by Batrakov83**

[Official Website](https://lokix.pages.dev/) | [GitHub](https://github.com/tekinberkay53-pixel/LOK-X)
