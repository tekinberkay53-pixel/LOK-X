# LOKIX

### Universal Game Translation Toolkit for PlayStation 5

**Translate. Patch. Play.**

LOKIX is an open-source PS5 homebrew toolkit designed to extract, translate and replace in-game text across multiple game engines.

Create game translation patches directly on your PlayStation 5 without requiring a PC for the patch creation process.

**Version:** 0.10.0 TEST  
**Platform:** PlayStation 5  
**License:** GPL-3.0  
**Developer:** Batrakov83

🌐 **Official Website:** https://lokix.pages.dev/

---

## Features

- Automatic installed game detection
- Multi-language translation support
- PPSA-based dictionary matching
- CSV translation extraction and injection
- Native PS5 patch creation
- Built-in translation dictionaries
- Translation library management
- Game archive extraction and rebuilding
- AES-256 key input for supported Unreal archives
- Oodle, Zlib, LZ4 and other compression support
- Patch creation progress tracking
- Patch removal and recovery
- Experimental write protection
- Virtual PS5 testing environment

## Game Engine Support

| Game Engine | Read | Write |
|---|---|---|
| Unreal Engine 4 / 5 | ✅ | ✅ |
| RE Engine | ✅ | ✅ |
| Unity | ✅ | ✅ |
| Decima | ✅ | ⚠️ |
| Anvil | ✅ | ⚠️ |
| FromSoftware | ✅ | 🧪 |
| Northlight | ✅ | 🧪 |
| Insomniac | ✅ | 🧪 |
| CryEngine | ✅ | 🧪 |
| Crystal Dynamics | ✅ | 🧪 |
| id Tech | ✅ | 🧪 |
| MT Framework | ✅ | 🧪 |
| Godot | ✅ | 🧪 |
| Creation Engine | ✅ | 🧪 |
| Source Engine | ✅ | 🧪 |
| GameMaker | ✅ | 🧪 |
| RPG Maker | ✅ | 🧪 |
| Ren'Py | ✅ | 🧪 |
| Frostbite | ⚠️ | ❌ |
| IW Engine | ⚠️ | ❌ |
| RAGE | ⚠️ | ❌ |
| Snowdrop | ⚠️ | ❌ |
| Dragon Engine | ⚠️ | 🔒 |

### Support Legend

- ✅ Implemented for supported formats
- 🧪 Experimental implementation
- ⚠️ Partial or version-specific support
- ❌ Not supported
- 🔒 Disabled for safety

Engine support does not guarantee compatibility with every game, archive version or encryption method.

## Unreal Engine Support

LOKIX includes extensive Unreal Engine archive support:

- PAK archives
- IoStore
- UTOC / UCAS
- LOCRES localization resources
- StringTable resources
- Multi-part UCAS archives
- AES-256 encrypted archives
- Kraken
- Mermaid
- Selkie
- Leviathan
- Zlib
- LZ4

Support varies by archive version and format.

## What's New in 0.10.0

- Expanded support across 16 game engine families
- Improved archive extraction and rebuilding
- Experimental translation injection for additional engines
- GTA VI 1.03 Turkish translation integration
- Improved CryEngine write support
- Independent archive validation
- Improved malformed-file handling
- Reproducible source builds

### Development Test Results

| Test | Result |
|---|---|
| Unreal archive tests in 0.9.69 | 574/574 |
| Unit tests in 0.10.0 | 23/23 |
| Virtual PS5 scenarios | 38/38 |
| Malformed-file tests | 1360/1360 |

These are reported development test results, not a real-world game compatibility guarantee.

## Installation

1. Download the latest LOKIX ELF release.
2. Prepare a compatible PS5 homebrew environment.
3. Launch LOKIX.elf using a compatible ELF loader.
4. Open the LOKIX interface.
5. Select an installed game.
6. Select or import a compatible translation dictionary.
7. Create your translation patch.

Always verify the game version and dictionary compatibility before creating a patch.

## Translation Dictionaries

LOKIX uses PPSA-based CSV translation dictionaries.

The dictionary system is designed to support multiple languages, not only Turkish.

Community translators can contribute dictionaries for additional games and languages.

## Safety

LOKIX is currently under active development.

Experimental write support is disabled by default.

- Back up important files.
- Do not use incompatible game dictionaries.
- Do not interrupt patch creation.
- Test experimental patches offline.
- Remove incompatible patches before launching the game again.

Virtual PS5 tests do not replace testing on actual PS5 hardware.

## Roadmap

- Expanded game engine compatibility
- Real PS5 hardware validation
- Additional archive formats
- Improved font and character support
- Community translation dictionaries
- Expanded language support
- Improved patch recovery
- Performance improvements

## Contributing

Contributions are welcome!

Developers, translators and reverse-engineering researchers can help improve LOKIX through:

- Game engine research
- Archive format documentation
- Translation dictionaries
- Bug reports
- Compatibility testing
- Code improvements

Please include detailed information when reporting an issue, including the game version, PPSA identifier, LOKIX version and relevant logs.

## License

LOKIX source code is licensed under the GNU General Public License v3.0.

Third-party components remain subject to their respective licenses.

Game assets, proprietary game data and translation dictionaries are not automatically covered by the LOKIX source code license.

## Disclaimer

LOKIX is an independent homebrew project and is not affiliated with Sony Interactive Entertainment or any game developer or publisher.

Use LOKIX only with games and files you are legally authorized to modify.

## Credits

**Batrakov83**

Thanks to the homebrew, open-source and game translation communities.

---

**LOKIX — Breaking language barriers in gaming.**
