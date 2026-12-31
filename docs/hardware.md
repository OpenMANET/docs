---
layout: default
title: Hardware
nav_order: 4
has_children: true
permalink: /hardware
description: Compare supported OpenMANET boards, HaLow modules, camera options, and Wi-Fi 6 cards. Check USB and PCIe compatibility before buying parts.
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

These options affect the secondary MT7915 Wi-Fi mesh radio. Verify HaLow connectivity first and keep a separate management path available while rebooting or reconnecting peers. Test one option at a time and compare traffic in both directions.

### Explicit single-user beamforming

The transmitter sends a sounding signal and uses feedback from one peer to adjust how its antennas transmit to that peer. This is the opt-in Wi-Fi 6 beamforming feature in 1.9.0. The transmitter needs at least two transmit chains.

On **both MT7915 peers**, uncomment or add this line in `/etc/modules.conf`, then reboot both nodes.

```text
options mt7915e mesh_su_txbf=1
```

Run `cat /sys/module/mt7915e/parameters/mesh_su_txbf` on each node. Expect `Y` for enabled or `N` for the default. To disable it, remove the parameter or comment out its dedicated line and reboot both peers.

In a 2.4 GHz HE20 test between two Ravens, the weaker direction improved from 7.11 to 10.76 Mbit/s at one placement and offered load. The 40 MHz test showed no consistent gain. [Beamforming tests](https://github.com/OpenMANET/firmware/pull/106)

### Implicit beamforming (experimental)

The transmitter estimates the path from signals it receives from the peer. The existing mt76 driver exposes a temporary control on builds with debugfs available. The setting applies to the MT7915 device. In an 802.11n bench test with two streams and automatic rates, the driver recorded zero implicit beamformed transmissions. [Test conditions and results](https://github.com/OpenMANET/firmware/pull/106)

Leave explicit beamforming off for this test. Run `iw dev` to find the MT7915 mesh interface and its PHY. For example, `phy#1` corresponds to `phy1`. As root on each transmitting node, substitute the correct PHY below.

```sh
radio=/sys/kernel/debug/ieee80211/phy1/mt76
cat "$radio/implicit_txbf"
```

If the file exists, record its original value. Enable the option and check that it reads back as `1`.

```sh
echo 1 > "$radio/implicit_txbf"
cat "$radio/implicit_txbf"
```

Reconnect the mesh peers to apply the change. To restore the default, run `echo 0 > "$radio/implicit_txbf"` in the same shell and reconnect the peers, or reboot.

### Verify beamforming activity

Where debugfs is available, set `radio` as above and run this command before and after sending unicast traffic over the MT7915 link.

```sh
grep 'Tx Beamformer applied PPDU counts' "$radio/tx_stats"
```

An increase in `eBF` indicates explicit beamforming activity. An increase in `iBF` indicates implicit activity. These counters cover the radio, so isolate the test traffic when checking a particular peer.

### HE Extended Range SU

This separate transmission mode trades peak throughput for a more robust single-stream transmission at MCS 0. It requires the primary MT7915 PHY on a 2.4 GHz HE20 mesh with SAE. It applies to protected unicast data when the receiving peer advertises support.

Add the following line to `/etc/modules.conf` on **both peers** and reboot both nodes.

```text
options mt7915e mesh_er_su=1
```

Check for `Y` with `cat /sys/module/mt7915e/parameters/mesh_er_su`. Remove the parameter or comment out its dedicated line and reboot to return to the default (`N`). Short-range tests confirmed packet delivery in both directions. The range improvement remains unmeasured. [HE Extended Range SU test notes](https://github.com/OpenMANET/firmware/blob/1.9.0/docs/mt7915-mesh-er-su.md)

### Traffic LED

MT7915 traffic LED updates are off by default in 1.9.0. To restore them, set the `mt7915e` module parameter `disable_traffic_led=0` at load time. [Firmware change](https://github.com/OpenMANET/firmware/commit/bee61533fccef0bea87e3fea445c7379755ec333)

## Supported Cameras

Raspberry Pi firmware images support CSI cameras through libcamera and MediaMTX. The tested module is the [Arducam 8 MP IMX219 Camera Module V2-compatible camera](https://www.amazon.com/dp/B083BHJZ16). Drivers are also included for Raspberry Pi Camera Modules 1, 2, and 3 (OV5647, IMX219, and IMX708), plus the IMX477-based Raspberry Pi High Quality Camera.

Camera services start only when `cam -l` detects a compatible sensor. See [Cameras](./hardware/cameras) for compatibility, service behavior, and ATAK Sensor CoT integration. See [Video](./video) for SRT and RTSP playback.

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
| [Cameras](./hardware/cameras) | Supported CSI cameras, automatic startup, and ATAK Sensor CoT integration |
| [HaLowLink2](./hardware/halowlink2) | HaLowLink2-specific hardware notes |
| [Heltec](./hardware/heltec) | Heltec hardware support |
| [Gateworks Venice](./hardware/venice) | Gateworks Venice hardware support |
