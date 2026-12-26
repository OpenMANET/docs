---
layout: default
title: Hardware
nav_order: 4
has_children: true
permalink: /hardware
description: Overview of all supported hardware for OpenMANET nodes.
---

# Hardware

Choose the board first, then check how the radio connects. A mini-PCIe slot can carry USB, PCIe or both depending on the carrier. An MM8108 USB radio needs USB data lines. An MT7915 PCIe card needs a PCIe connection.

## Dual-radio nodes

Start with a HaLow radio on every node. For example, two nodes equipped with MM8108 HaLow radios can each add an MT7915 for a second mesh link over Wi-Fi 6. Gateworks Venice 7200 and 7500 also have slots for two radios. Check the [Venice card list](./hardware/venice) and [how the radios work together](./networking#how-the-radios-work-together). A client hotspot alone does not add a mesh link.

## Supported Single-Board Computers

| Device | Status | Notes |
|--------|--------|-------|
| Raspberry Pi 4 | ✅ Tested | Onboard Wi‑Fi works in AP mode on SPI-based builds |
| Raspberry Pi CM4 | ✅ Tested | Recommended for advanced/multi-interface builds; CM4 carrier boards add M.2, dual Ethernet, etc. |
| Raspberry Pi 3B | ✅ Supported | Requires selecting the correct image for your HaLow interface |
| Raspberry Pi Zero 2 W | ✅ Supported | Uses `rpi3` firmware images; suitable for lightweight/portable nodes |
| HaLowLink2 | ✅ Supported | Integrated HaLow device — see [HaLowLink2](./hardware/halowlink2) |
| Heltec | ✅ Supported  | See [Heltec](./hardware/heltec) for current status |
| Gateworks Venice | ✅ Supported | See [Gateworks Venice](./hardware/venice) |

---

## Supported HaLow Modules

| Device | Interface | MM Chipset | Notes |
|--------|-----------|------------|-------|
| Seeed WM1302 + Wio-WM6108 | SPI | MM6108 | Common "Seeed board" setup; works on all supported Pi variants |
| Silex SX-SDMAH | SDIO | MM6108 | |
| Alfa AHPI6108E | SDIO | MM6108 | |
| [Gateworks GW16167](https://www.gateworks.com/products/wireless-options/gw16167-mm8108-802-11ah-halow-wifi-m2-card/) | M.2 E-Key (USB 2.0) | MM8108 | Recommended for new Pi 4 / CM4 builds; global radio; up to +26 dBm transmit power |
| [Gateworks GW16170](https://www.gateworks.com/products/wireless-options/gw16170-mm8108-m20-802-11ah-halow-wifi-m2-card/) | M.2 E-Key (USB 2.0) | MM8108-M20 | High-power North America option; up to +28.5 dBm transmit power |

Choose either an MM6108 radio or an MM8108 radio for a node; the cards are alternatives, not a combined radio setup. The MM8108 offers higher peak throughput and improved receive sensitivity compared with the MM6108. Raspberry Pi 4 and CM4 users can reuse a Seeed WM1302 Pi HAT with a USB-capable mini-PCIe-to-M.2 E-Key adapter and a required USB-A-to-USB-C data cable. See [Raspberry Pi Variants](./hardware/raspberry-pi#choose-one-radio-path) for the comparison, DigiKey shopping list, connection diagram, and firmware guidance.

### Interface Types at a Glance

| Interface | Throughput | Onboard Wi‑Fi | Typical Boards |
|-----------|------------|----------------|----------------|
| SPI | Lower | ✅ Available (AP mode) | Seeed WM1302 HAT |
| SDIO | Higher | ❌ Conflicts with HaLow bus | Silex, Alfa |
| USB | Higher | N/A | Gateworks GW16167 & GW16170 |

## MT7915 mesh options

On 1.9.0, verify HaLow connectivity first, then establish a 20 MHz link between the secondary MT7915 radios. To test explicit single-user transmit beamforming, uncomment `options mt7915e mesh_su_txbf=1` in `/etc/modules.conf` on both MT7915 peers and reboot them. Comment the line again and reboot to return to the default. Keep another management path available while changing the radio.

HE Extended Range SU (`mesh_er_su`) is a separate 2.4 GHz HE20 transmission mode. Enabling beamforming does not enable it. Neither option applies to HaLow.

MT7915 traffic LED updates are off by default in 1.9.0. To restore them, set the `mt7915e` module parameter `disable_traffic_led=0` at load time. [Firmware change](https://github.com/OpenMANET/firmware/commit/bee61533fccef0bea87e3fea445c7379755ec333)

## Supported Cameras

Raspberry Pi firmware images support CSI cameras through libcamera and MediaMTX. The tested module is the [Arducam 8 MP IMX219 Camera Module V2-compatible camera](https://www.amazon.com/dp/B083BHJZ16). Drivers are also included for Raspberry Pi Camera Modules 1, 2, and 3 (OV5647, IMX219, and IMX708), plus the IMX477-based Raspberry Pi High Quality Camera.

Camera services start only when `cam -l` detects a compatible sensor. See [Cameras](./hardware/cameras) for compatibility, SRT and RTSP playback, service behavior, and ATAK Sensor CoT integration.

---

## Optional Accessories

| Item | Notes |
|------|-------|
| [WaveShare UPS HAT D (21700)](https://www.waveshare.com/ups-hat-d.htm) | Battery-backed power for field use |
| [Panda PAU06 USB Wi-Fi Adapter](https://www.amazon.com/dp/B00762YNMG) | Secondary Wi‑Fi interface (drivers included) |
| [USB GPS Receiver (u-blox)](https://www.amazon.com/dp/B01MTU9KTF) | Optional local position source. See [GNSS](./gnss) for ATAK position input. |
| [Arducam 8 MP IMX219 Camera](https://www.amazon.com/dp/B083BHJZ16) | Tested CSI camera; provides RTSP video and ATAK Sensor CoT on Raspberry Pi nodes |
| [21700 Rechargeable Batteries](https://www.amazon.com/dp/B0D3GX96H6) | For use with WaveShare UPS HAT D |

---

## Sub-pages

| Page | Description |
|------|-------------|
| [Raspberry Pi Variants](./hardware/raspberry-pi) | MM8108 upgrade path, detailed parts list, interface reference, CM4 carrier boards, and M.2 Wi‑Fi cards |
| [Cameras](./hardware/cameras) | Supported CSI cameras, MediaMTX RTSP streaming, and ATAK Sensor CoT integration |
| [HaLowLink2](./hardware/halowlink2) | HaLowLink2-specific hardware notes |
| [Heltec](./hardware/heltec) | Heltec hardware support |
| [Gateworks Venice](./hardware/venice) | Gateworks Venice hardware support |
