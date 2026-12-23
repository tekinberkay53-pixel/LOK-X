LOKIX
PS5 için oyun metni çıkarma ve çeviri (dil dosyası) uygulama aracı. Jailbreak'li konsolda çalışan bir payload'tır (LOKIX.elf); konsolun içinde yerel bir sunucu açar, tarayıcıdan açılan bir arayüzle kullanılır.

En önemli ilke: Çeviri uygulanırken orijinal oyun dosyalarına dokunulmaz. Değiştirilmiş kopya /data/homebrew/backports/<OYUN>/... altına yazılır. Çevirmen imzaları korunur.

Özellikler
Oyunları otomatik tarama — PS5'teki oyunları bulur, PPSA kodunu ve adını listeler.
İngilizce metni otomatik bulma — oyunun kataloğunu/paketlerini tarar, _en metin paketlerini öncelikli arar.
CSV çıkarma — oyun metnini düzenlenebilir CSV olarak dışa aktarır (source,target ya da GUID / ID / HASH / NAMESPACE sütunlu düzen).
Otomatik eşleme — CSV'de GUID/ID/HASH yoksa metni kendisi eşleştirir; her oyunun kendi kimlik düzenini tanır.
Backport yöntemi — çeviri oyunun kopyasına yazılır, orijinal dosyalar değişmez. Yazılan dosya yeniden okunup doğrulanır.
Font kontrolü — oyunun fontunda Türkçe harf yoksa ş→s, ğ→g, ı→i gibi otomatik sadeleştirir; ya da elle seçilir (hep Türkçe harf / hep sade).
Online kütüphane — hazır dil dosyaları GitHub'dan doğrudan indirilir; oyunun adı ve varsa küçük kapak görseli otomatik gösterilir.
Güvenli davranış — şifreli arşivlere dokunmaz, atlar; tanımadığı düzende hiçbir şey yazmaz, teşhis dosyası bırakır.
Türkçe / İngilizce arayüz 
Desteklenen oyun motorları
Motor	Biçimler	Not
Unity	UnityFS paket, .assets, level; LZ4 / LZMA	TextAsset/MonoBehaviour, UITextTable, Pixel Crushers Dialogue System, languages.arch (blob)
Unreal Engine 4 / 5	.pak, IoStore (.ucas / .utoc), .locres, uasset metin tabloları	Oodle Kraken, zlib, zstd çözme; AES'li arşivler (anahtar varsa)
RE Engine & MT Framework (Capcom)	.pak içindeki .msg; .arc içindeki GMD	GUID ve satır adıyla eşleme
AnvilNext / Anvil (Assassin's Creed)	.forge	Metin paketleri (sürüm 31)
Asura (Rebellion)	.asr_en (HTXT)	
RAGE (Rockstar)	.rpf (teşhis), GXT2	Arşivler şifreli. GTA VI için gömülü yama kullanılır
Decima (Horizon, Death Stranding) henüz desteklenmiyor.

Hazır sözlüğü olmayan oyunlarda da çalışabilir, ama aynı motoru kullanan her oyun desteklenmez. Dosya düzeni oyundan oyuna değişir.

Sınırlar: Şifreli arşivler (anahtar yoksa), Oodle Mermaid / Selkie / Leviathan, çoğu oyunda .uasset içindeki metinler ve İngilizce dışındaki kaynak diller desteklenmez.

Kütüphanedeki oyunlar
Unreal Engine Avowed · Banishers: Ghosts of New Eden · Black Myth: Wukong* · Borderlands 4 · Clair Obscur: Expedition 33 · Clive Barker's Hellraiser: Revival · Dispatch · Final Fantasy VII Rebirth* · Hela: of Mice & Magic · It Takes Two · Little Nightmares III · Lost Soul Aside · Mafia: The Old Country · Metal Gear Solid Delta: Snake Eater · Phantom Blade Zero · REANIMAL · Silent Hill 2 · Silent Hill f · Split Fiction · The Elder Scrolls IV: Oblivion Remastered · The First Berserker: Khazan · The Midnight Walk · The Outer Worlds 2* · WUCHANG: Fallen Feathers

Capcom RE Engine Dragon's Dogma 2 · Onimusha: Way of the Sword · PRAGMATA · Resident Evil Requiem

Unity Forever Ago* · Tainted Grail: The Fall of Avalon*

Anvil Assassin's Creed Shadows*

Asura Atomfall*

Oyuna özel destek GYLT · LEGO Batman

Gömülü yama (IW Engine) Call of Duty MW4 · Çeviri: Batrakov83, musa, BlackboxPS · Yalnız çevrim dışı oynayın, yalnız desteklenen oyun sürümünde çalışır

Gömülü yama (RAGE) Grand Theft Auto VI (v01.002.001) · Çeviri: vicdum (MIT) · Sponsor: Clou.TR · Yalnız çevrim dışı oynayın · v01.003.001 yakında

* Deneysel: sözlüğü hazır, desteği PS5'teki oyun dosyasıyla henüz denenmedi. Hata alırsan /data/lokix/logs/lokix.log dosyasını gönder.

Kullanım
LOKIX.elf dosyasını Payload Manager ile PS5'e gönder ve çalıştır.
Çevirmek istediğin oyunu ana menüde açık bırak.
LOKIX arayüzünde oyunu seç → Analiz et.
CSV çıkar ile metni al ve çevir; ya da kütüphaneden hazır dil dosyasını indir.
Yama oluştur ile çeviriyi uygula.
Oyunu kapatıp yeniden aç — artık Türkçe.
Katkıda bulunmak
Kendi çevirini ya da bir oyunun kapak görselini depoya eklemek ister misin? Bkz. CONTRIBUTING.md.

