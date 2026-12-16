# Changelog

## [1.0.0-preview.117](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.116...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.117) (2026-12-16)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.116 to ^1.0.0-preview.117

## [1.0.0-preview.116](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.115...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.116) (2026-12-08)


### Bug Fixes

* **abstractions:** trim content types before factory lookup ([#2257](https://github.com/microsoft/kiota-typescript/issues/2257)) ([eae59c2](https://github.com/microsoft/kiota-typescript/commit/eae59c27fdfe21023b41cb7aa23cbb23fb0c0022))
* **http:** join multiple header values with a comma ([#2268](https://github.com/microsoft/kiota-typescript/issues/2268)) ([d69c07f](https://github.com/microsoft/kiota-typescript/commit/d69c07f6030682e1ae68b88fc54971e0d8d5ee84))
* **http:** resolve relative redirect locations that contain "://" ([#2243](https://github.com/microsoft/kiota-typescript/issues/2243)) ([32bf54b](https://github.com/microsoft/kiota-typescript/commit/32bf54b8b0c41515a691c2966d8d4d5bfd154934))
* **http:** return DateOnly, TimeOnly and Duration from sendPrimitive ([#2269](https://github.com/microsoft/kiota-typescript/issues/2269)) ([1757d7e](https://github.com/microsoft/kiota-typescript/commit/1757d7e3cba357271a67da4f28eb1bc52236ffe0))
* **http:** use backoff for unparseable Retry-After values ([#2249](https://github.com/microsoft/kiota-typescript/issues/2249)) ([2a4f611](https://github.com/microsoft/kiota-typescript/commit/2a4f61111cce0a12f0d83760ffa89f77a990b564))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.115 to ^1.0.0-preview.116

## [1.0.0-preview.115](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.114...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.115) (2026-11-26)


### Bug Fixes

* **http:** align built-in middleware order ([#2239](https://github.com/microsoft/kiota-typescript/issues/2239)) ([1ce9429](https://github.com/microsoft/kiota-typescript/commit/1ce9429ad264f78d9d5acfb460be2c06b3d41d0f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.114 to ^1.0.0-preview.115

## [1.0.0-preview.114](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.113...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.114) (2026-11-16)


### Features

* **http:** add option to retry only unprocessed mutations ([#2230](https://github.com/microsoft/kiota-typescript/issues/2230)) ([54e0562](https://github.com/microsoft/kiota-typescript/commit/54e0562e71e86d77fa0a35d664c58c76a59778cd))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.113 to ^1.0.0-preview.114

## [1.0.0-preview.113](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.112...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.113) (2026-11-10)


### Bug Fixes

* **http:** align redirect and retry handlers with async span lifecycle and propagate tracerName ([#2215](https://github.com/microsoft/kiota-typescript/issues/2215)) ([0434366](https://github.com/microsoft/kiota-typescript/commit/0434366d2e357546da4abc2ebf00715ffa9ee5d3))
* **http:** isolate parameters name decoding option key and align span lifecycle ([#2212](https://github.com/microsoft/kiota-typescript/issues/2212)) ([3028d9f](https://github.com/microsoft/kiota-typescript/commit/3028d9f955257d5041a1e26901a9f1195db94ed3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.112 to ^1.0.0-preview.113

## [1.0.0-preview.112](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.111...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.112) (2026-11-03)


### Bug Fixes

* **http:** align authorization, chaos, compression, and bodyInspection handlers with async span lifecycle ([#2213](https://github.com/microsoft/kiota-typescript/issues/2213)) ([e088dfc](https://github.com/microsoft/kiota-typescript/commit/e088dfcd9ba994ada9766e11122d4d72f55c9115))
* **http:** align userAgentHandler and urlReplaceHandler with async span lifecycle and exception recording ([#2196](https://github.com/microsoft/kiota-typescript/issues/2196)) ([bb15061](https://github.com/microsoft/kiota-typescript/commit/bb150619cd11deda78d898b452c0b070478ae290))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.111 to ^1.0.0-preview.112

## [1.0.0-preview.111](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.110...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.111) (2026-10-21)


### Bug Fixes

* **http:** fix span name, lifecycle and header isolation in headersInspectionHandler ([#2190](https://github.com/microsoft/kiota-typescript/issues/2190)) ([1c5e90d](https://github.com/microsoft/kiota-typescript/commit/1c5e90d3d6ab4b1eecb1d24a80276e9556b5d7da))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.110 to ^1.0.0-preview.111

## [1.0.0-preview.110](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.109...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.110) (2026-10-06)


### Bug Fixes

* Fixing redirect handler 301 handling ([#2162](https://github.com/microsoft/kiota-typescript/issues/2162)) ([f4ea74c](https://github.com/microsoft/kiota-typescript/commit/f4ea74ca87bc0f203ff6de2dfcb7f7181c74eb23))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.109 to ^1.0.0-preview.110

## [1.0.0-preview.109](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.108...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.109) (2026-09-28)


### Features

* **http:** implement body inspection handler ([#2136](https://github.com/microsoft/kiota-typescript/issues/2136)) ([03330ef](https://github.com/microsoft/kiota-typescript/commit/03330ef083d72103c48c5a429a7f840e9390cfed))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.108 to ^1.0.0-preview.109

## [1.0.0-preview.108](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.107...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.108) (2026-09-21)


### Features

* Add support for the HTTP QUERY verb (RFC 10008) ([#2143](https://github.com/microsoft/kiota-typescript/issues/2143)) ([6555067](https://github.com/microsoft/kiota-typescript/commit/6555067e1f4634042da0cd005da918ed720d671f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.107 to ^1.0.0-preview.108

## [1.0.0-preview.107](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.106...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.107) (2026-09-04)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.106 to ^1.0.0-preview.107

## [1.0.0-preview.106](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.105...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.106) (2026-08-27)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.105 to ^1.0.0-preview.106

## [1.0.0-preview.105](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.104...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.105) (2026-08-11)


### Bug Fixes

* bump typescript from 5.9.3 to 7.0.2 ([#2071](https://github.com/microsoft/kiota-typescript/issues/2071)) ([039f23a](https://github.com/microsoft/kiota-typescript/commit/039f23af4efa70de1cea9048b5480c85c4d829e9))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.104 to ^1.0.0-preview.105

## [1.0.0-preview.104](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.103...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.104) (2026-08-07)


### Features

* **http-fetchlibrary:** export defaultScrubSensitiveHeaders for comp… ([6f067ed](https://github.com/microsoft/kiota-typescript/commit/6f067edb83af7e2a35cd06069591a16a0a12eb9e))
* **http-fetchlibrary:** export defaultScrubSensitiveHeaders for composition ([511cd50](https://github.com/microsoft/kiota-typescript/commit/511cd503092f280f96a2371705574a934916d2a9))


### Bug Fixes

* **http-fetchlibrary:** restore closing brace and de-duplicate proxy-authorization note ([0235d3a](https://github.com/microsoft/kiota-typescript/commit/0235d3aebf0550ec6c3df67644f1c033a7abc171))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.103 to ^1.0.0-preview.104

## [1.0.0-preview.103](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.102...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.103) (2026-06-17)


### Bug Fixes

* **serialization:** handle primitive collection type feedback ([5c9ebc3](https://github.com/microsoft/kiota-typescript/commit/5c9ebc319d9d9aff163661f7bbe899024dc2f05c))
* **serialization:** pass primitive collection type ([500f75d](https://github.com/microsoft/kiota-typescript/commit/500f75dc3d8fc49e20c273de18525ec7c6bcb85e))
* **serialization:** pass primitive collection type ([1bd4b46](https://github.com/microsoft/kiota-typescript/commit/1bd4b46ff801281625eb7a495d3b69cab0162b74))
* **serialization:** require primitive collection type ([ee567f8](https://github.com/microsoft/kiota-typescript/commit/ee567f8447f9315c25d112168792f97c6e8517d3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.102 to ^1.0.0-preview.103

## [1.0.0-preview.102](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.101...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.102) (2026-05-25)


### Bug Fixes

* **http-fetchlibrary:** case-insensitive scrub of Authorization, Cookie, Proxy-Authorization on cross-origin redirect (GHSA-396q-4vc8-28x9) ([4dab0e2](https://github.com/microsoft/kiota-typescript/commit/4dab0e233e1196817b253006e69498db073b6296))
* **http:** case insensitive header removal ([09f8bd9](https://github.com/microsoft/kiota-typescript/commit/09f8bd9b34d68bf412a9b78f6ca7e7961ef14974))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.101 to ^1.0.0-preview.102

## [1.0.0-preview.101](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.100...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.101) (2026-05-06)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.100 to ^1.0.0-preview.101

## [1.0.0-preview.100](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.99...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.100) (2026-03-02)


### Bug Fixes

* redirect fix implementation as the dotnet version ([e2006c8](https://github.com/microsoft/kiota-typescript/commit/e2006c899705fe2795099fdfc0b7c4d4c5e41a46))
* redirect fix implementation as the dotnet version ([e2006c8](https://github.com/microsoft/kiota-typescript/commit/e2006c899705fe2795099fdfc0b7c4d4c5e41a46))
* redirect vulnerability fix implementation as the dotnet version of kiota ([74886cc](https://github.com/microsoft/kiota-typescript/commit/74886cc4c3ddc93a326d3bd091bc80757ab8b532))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.99 to ^1.0.0-preview.100

## [1.0.0-preview.99](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.98...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.99) (2025-10-10)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.98 to ^1.0.0-preview.99

## [1.0.0-preview.98](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.97...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.98) (2025-09-04)


### Bug Fixes

* additional stream type fixes ([d40e720](https://github.com/microsoft/kiota-typescript/commit/d40e720b56fba83810e105cddf8f0c2cd1cb3f4e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.97 to ^1.0.0-preview.98

## [1.0.0-preview.97](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.96...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.97) (2025-08-05)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.96 to ^1.0.0-preview.97

## [1.0.0-preview.96](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.95...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.96) (2025-06-17)


### Bug Fixes

* removes verbose logging for handlers factory ([a7c036f](https://github.com/microsoft/kiota-typescript/commit/a7c036fdd993dca6763d287fed94c8f0b18c5488))
* removes verbose logging for handlers factory ([d0eda43](https://github.com/microsoft/kiota-typescript/commit/d0eda4366819240f299c5648080001a40f308f2f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.95 to ^1.0.0-preview.96

## [1.0.0-preview.95](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.94...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.95) (2025-06-10)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.94 to ^1.0.0-preview.95

## [1.0.0-preview.94](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.93...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.94) (2025-06-02)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.93 to ^1.0.0-preview.94

## [1.0.0-preview.93](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.92...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.93) (2025-04-14)


### Features

* Adds 304 to return undefined body ([4358679](https://github.com/microsoft/kiota-typescript/commit/43586797190480d2f46a455655e1a77db5259dc0))
* Adds 304 to return undefined body ([a0d7448](https://github.com/microsoft/kiota-typescript/commit/a0d744876d9a0dd7b461d0c32baad06b7c108ee3))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.92 to ^1.0.0-preview.93

## [1.0.0-preview.92](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.91...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.92) (2025-03-24)


### Bug Fixes

* Removes singleton registries ([#1634](https://github.com/microsoft/kiota-typescript/issues/1634)) ([8baf6e3](https://github.com/microsoft/kiota-typescript/commit/8baf6e3ae7f479f3745c502c93513678eb9f05c6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.91 to ^1.0.0-preview.92

## [1.0.0-preview.91](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.90...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.91) (2025-03-21)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.90 to ^1.0.0-preview.91

## [1.0.0-preview.90](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.89...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.90) (2025-03-21)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.89 to ^1.0.0-preview.90

## [1.0.0-preview.89](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.88...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.89) (2025-03-19)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.88 to ^1.0.0-preview.89

## [1.0.0-preview.88](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.87...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.88) (2025-03-19)


### Bug Fixes

* error Operation attempted on ended Span ([fc930f6](https://github.com/microsoft/kiota-typescript/commit/fc930f6f85359e313a325d8328cf419deb0d9dd8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.87 to ^1.0.0-preview.88

## [1.0.0-preview.87](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.86...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.87) (2025-03-17)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.86 to ^1.0.0-preview.87

## [1.0.0-preview.86](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.85...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.86) (2025-03-12)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.85 to ^1.0.0-preview.86

## [1.0.0-preview.85](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.84...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.85) (2025-03-04)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.84 to ^1.0.0-preview.85

## [1.0.0-preview.84](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.83...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.84) (2025-02-17)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.83 to ^1.0.0-preview.84

## [1.0.0-preview.83](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.82...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.83) (2025-02-13)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.82 to ^1.0.0-preview.83

## [1.0.0-preview.82](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.81...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.82) (2025-02-03)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.81 to ^1.0.0-preview.82

## [1.0.0-preview.81](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.80...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.81) (2025-01-31)


### Features

* adds authorization handler ([#1575](https://github.com/microsoft/kiota-typescript/issues/1575)) ([f9ff6ab](https://github.com/microsoft/kiota-typescript/commit/f9ff6ab91af308ce69cc86a8f8e5cc3eaebaf751))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.80 to ^1.0.0-preview.81

## [1.0.0-preview.80](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.79...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.80) (2025-01-21)


### Features

* disable default compression ([72e7011](https://github.com/microsoft/kiota-typescript/commit/72e7011067e19dde7290770bf64093f0b3fb1902))
* disable default compression ([8ed62c2](https://github.com/microsoft/kiota-typescript/commit/8ed62c219dcc586f32494669910cd62f87f5cd47))


### Bug Fixes

* handle 3XX responses ([5145d6a](https://github.com/microsoft/kiota-typescript/commit/5145d6abcb91557639c1129bcd12bb70f2bee2ea))
* handles 3xx responses with no header ([856de64](https://github.com/microsoft/kiota-typescript/commit/856de6473ddd5c2dfd522c94341d943410a32ea9))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.79 to ^1.0.0-preview.80

## [1.0.0-preview.79](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.78...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.79) (2025-01-09)


### Features

* adds url replacement as a default ([#1540](https://github.com/microsoft/kiota-typescript/issues/1540)) ([acca423](https://github.com/microsoft/kiota-typescript/commit/acca4232303781509c47c48fd6edf94c3a857ad5))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.78 to ^1.0.0-preview.79

## [1.0.0-preview.78](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.77...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.78) (2024-12-19)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.77 to ^1.0.0-preview.78

## [1.0.0-preview.77](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.76...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.77) (2024-11-22)


### Bug Fixes

* remove zlib compression in node ([e8ceb56](https://github.com/microsoft/kiota-typescript/commit/e8ceb56e8b338570ed7925dd5da8a9433ea54146))
* remove zlib compression in node ([5a80e23](https://github.com/microsoft/kiota-typescript/commit/5a80e23642b9038b8ca5e06b20c599899f091333))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.76 to ^1.0.0-preview.77

## [1.0.0-preview.76](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.75...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.76) (2024-11-21)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.75 to ^1.0.0-preview.76

## [1.0.0-preview.75](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.74...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.75) (2024-11-11)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.74 to ^1.0.0-preview.75

## [1.0.0-preview.74](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.73...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.74) (2024-11-07)


### Bug Fixes

* getting rid of unnecessary guid-typescript dependency ([ced60d1](https://github.com/microsoft/kiota-typescript/commit/ced60d1450d7fb8f774f02ffd2c24b44aa2f391a))
* getting rid of unnecessary guid-typescript dependency ([706ce3c](https://github.com/microsoft/kiota-typescript/commit/706ce3caf2b617a1ae6e419e1b3b3c8a70ad5368))
* using parseGuidString as validator function ([7a7c9ed](https://github.com/microsoft/kiota-typescript/commit/7a7c9edce621e26287592529b10bc495a91cc386))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.73 to ^1.0.0-preview.74

## [1.0.0-preview.73](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.72...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.73) (2024-11-05)


### Bug Fixes

* fix Eslint configuration to parse all files. ([9a58d21](https://github.com/microsoft/kiota-typescript/commit/9a58d21e783830af6b54ae1d40e1cf6ee6dd5a1d))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.72 to ^1.0.0-preview.73

## [1.0.0-preview.72](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.71...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.72) (2024-10-31)


### Miscellaneous Chores

* **@microsoft/kiota-http-fetchlibrary:** Synchronize microsoft-kiota versions


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.71 to ^1.0.0-preview.72

## [1.0.0-preview.71](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.70...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.71) (2024-10-28)


### Bug Fixes

* set version in package files to be updated by release please ([d33ddef](https://github.com/microsoft/kiota-typescript/commit/d33ddefccd5f8b1f0bcdcea3f8cf72a22bfb73e2))
* set version in package files to be updated by release please ([4da42b6](https://github.com/microsoft/kiota-typescript/commit/4da42b616bd5b87f3cc90d7d540c972744e2edee))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @microsoft/kiota-abstractions bumped from ^1.0.0-preview.70 to ^1.0.0-preview.71

## [1.0.0-preview.70](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.69...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.70) (2024-10-24)


### Features

* request body compression ([#1358](https://github.com/microsoft/kiota-typescript/issues/1358)) ([40440fb](https://github.com/microsoft/kiota-typescript/commit/40440fbd89edb2f59046c3bd38b5d1f0c80b40ae))

## [1.0.0-preview.69](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.67...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.69) (2024-10-22)


### Features

* request body compression ([#1358](https://github.com/microsoft/kiota-typescript/issues/1358)) ([40440fb](https://github.com/microsoft/kiota-typescript/commit/40440fbd89edb2f59046c3bd38b5d1f0c80b40ae))

## [1.0.0-preview.67](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.66...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.67) (2024-10-03)


### Features

* add release please ([#1366](https://github.com/microsoft/kiota-typescript/issues/1366)) ([59d3177](https://github.com/microsoft/kiota-typescript/commit/59d31776549f5f1b49096a4a7ebc6cf5cef16a76))


### Bug Fixes

* fixes `serializeMultipartBody` function to match the `ModelSerializerFunction<Parsable>` type after updates made in https://github.com/microsoft/kiota-typescript/pull/1248 ([f69c934](https://github.com/microsoft/kiota-typescript/commit/f69c934c229f7742265938da7457aaea7eb4c896))
* fixes `serializeMultipartBody` function to match the `ModelSerializerFunction<Parsable>` type after updates made in https://github.com/microsoft/kiota-typescript/pull/1248 ([d58d949](https://github.com/microsoft/kiota-typescript/commit/d58d949ccd7b92cfcee0ce190bbf0678e0a5321e))
* release please configuration tag alignment ([5d4f2ab](https://github.com/microsoft/kiota-typescript/commit/5d4f2ab4ca8fa8bb64969ad4ac564f95ac78ace9))
* release please configuration tag alignment ([4cc0151](https://github.com/microsoft/kiota-typescript/commit/4cc01512235d6d06b9d668216f8cc608deb2d94b))

## [1.0.0-preview.66](https://github.com/microsoft/kiota-typescript/compare/@microsoft/kiota-http-fetchlibrary@1.0.0-preview.65...@microsoft/kiota-http-fetchlibrary@1.0.0-preview.66) (2024-10-03)


### Features

* add release please ([#1366](https://github.com/microsoft/kiota-typescript/issues/1366)) ([59d3177](https://github.com/microsoft/kiota-typescript/commit/59d31776549f5f1b49096a4a7ebc6cf5cef16a76))


### Bug Fixes

* fixes `serializeMultipartBody` function to match the `ModelSerializerFunction<Parsable>` type after updates made in https://github.com/microsoft/kiota-typescript/pull/1248 ([f69c934](https://github.com/microsoft/kiota-typescript/commit/f69c934c229f7742265938da7457aaea7eb4c896))
* fixes `serializeMultipartBody` function to match the `ModelSerializerFunction<Parsable>` type after updates made in https://github.com/microsoft/kiota-typescript/pull/1248 ([d58d949](https://github.com/microsoft/kiota-typescript/commit/d58d949ccd7b92cfcee0ce190bbf0678e0a5321e))
* release please configuration tag alignment ([5d4f2ab](https://github.com/microsoft/kiota-typescript/commit/5d4f2ab4ca8fa8bb64969ad4ac564f95ac78ace9))
* release please configuration tag alignment ([4cc0151](https://github.com/microsoft/kiota-typescript/commit/4cc01512235d6d06b9d668216f8cc608deb2d94b))
