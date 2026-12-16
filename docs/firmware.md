---
layout: default
title: Firmware & Releases
nav_order: 2
permalink: /firmware
description: Firmware download guidance, naming conventions, and notable changes in recent OpenMANET releases.
---

# Firmware & Releases

Firmware images are published on GitHub: [OpenMANET Firmware Releases](https://github.com/OpenMANET/firmware/releases)

Match the image to the board and radio before flashing. For HaLowLink 2, Heltec HT-HD01 V2 and Gateworks Venice, use the dedicated board image and [platform instructions](./initial-setup.html).

## What’s new in 1.9.0-dev
{: #development-snapshot }

These changes are in **1.9.0-dev** since 1.8.1. A development image includes only the changes available when it was built. Check the [firmware](https://github.com/OpenMANET/firmware/tree/1.9.0-dev) and [package feed](https://github.com/OpenMANET/packages/tree/1.9.0-dev) for build details.

| Area | What changed |
|---|---|
| First boot | Supported Raspberry Pi images offer [setup over Wi-Fi](./initial-setup/raspberry-pi). Raspberry Pi upgrades preserve configured Wi-Fi when you keep settings. |
| HaLow | Morse Micro 2.2 drivers, 25 MHz Pi SPI, SDIO startup fixes, USB recovery fixes, TCP pacing and a multicast rate-control crash fix. [Wireless settings](./web-ui#halow-link-distance) now use the longest planned hop to set ACK timing. |
| Mesh | batman-adv and batctl move to 2026.4. The LuCI wizard defaults to [classic multicast flooding](./networking#multicast-on-the-mesh). |
| Wi-Fi 6 | MT7915 mesh peers can opt into single-user transmit beamforming. HE Extended Range SU is a separate option for 2.4 GHz HE20. See [MT7915 settings](./hardware#mt7915-mesh-options). |
| Voice | Supported images add [BTECH BS-22 Bluetooth PTT](./comms/setup#bs22). New configurations mark outgoing voice with [CS6](./comms#voice-priority). |
| Video | [Camera settings](./hardware/cameras#video-transport) add SRT and adaptive bitrate alongside RTSP. |

### Pending changes for 1.9.0-dev

These changes are under review. Check your build before relying on them.

- [Firmware #116](https://github.com/OpenMANET/firmware/pull/116) would preserve explicit user priority 6 on qualifying BATMAN broadcasts in mac80211. The CS6 IP marking alone does not guarantee that wireless queue selection.
- [Packages #68](https://github.com/OpenMANET/packages/pull/68) would keep native HaLow forwarding disabled where BATMAN handles forwarding, including on upgrades. Its [companion daemon change](https://github.com/OpenMANET/openmanetd/pull/243) covers saving radio settings. This leaves the multicast flooding policy unchanged.

---

## Choosing the Right Image

OpenMANET firmware filenames include the information you need to select the correct image:

- SBC/target (example: `rpi4`, `rpi3`)
- Morse Micro chipset family (example: `mm6108`, `mm8108`)
- HaLow interface (example: `spi`, `sdio`, `usb`)

> **Important:** Select your firmware downloads carefully. If you are using a Seeed Studio HaLow board, you typically want an image with `spi` in the name.

### HaLow Interface Guidance (SPI, SDIO, and USB)

- `spi` images are intended for SPI-based HaLow HATs (most commonly the Seeed WM1302 + Wio-WM6108 setups).
- `sdio` images are intended for SDIO-based HaLow modules (for example Silex or Alfa SDIO boards).
- `usb` images are intended for USB-connected MM8108 radios, including the Gateworks GW16167 and GW16170. For a Raspberry Pi 4 or CM4, select the `rpi4-mm8108-usb` image.

When reusing a Seeed WM1302 Pi HAT with a USB-connected MM8108 radio, connect a USB-A port on the Raspberry Pi to the USB-C port on the HAT with a data cable. The 40-pin header alone does not provide the radio's USB data connection. See [Raspberry Pi Variants](./hardware/raspberry-pi#reusing-a-seeed-wm1302-pi-hat-with-mm8108) for the complete adapter chain.

> Note: SDIO images can work across different SDIO boards, but the board configuration file (BCF) must match your specific radio/module. The default BCF is tuned for an Alfa board; for other SDIO boards you will need to obtain the correct BCF from the manufacturer and apply it.

### SBC Target Mapping

Use this as a quick guide for the `rpiX` part of the filename:

| SBC | Use firmware with |
|-----|-------------------|
| Raspberry Pi 4 / CM4 | `rpi4` |
| Raspberry Pi 3B | `rpi3` |
| Raspberry Pi Zero 2 W (Pi2W) | `rpi3` |

---

## Raspberry Pi SD card images

OpenMANET release assets are published as `sysupgrade` images (for example: `...-squashfs-sysupgrade.img.gz`).

- You can use these images for upgrades from within OpenWrt (LuCI or `sysupgrade`), and they are also what we publish for flashing to an SD card.
- OpenWrt stores configuration in its writable overlay; changing/rewriting the SD card partition table alone may not remove all prior state. If you are trying to completely start over, fully wipe the SD card before re-flashing.

### Starting Over (Recommended SD Card Wipe)

If you want a truly fresh install, we recommend fully formatting the SD card with SD Card Formatter before re-flashing:

- https://www.sdcard.org/downloads/formatter/

In SD Card Formatter, use **Overwrite format**.

---

## Installing OpenMANET Packages

Before installing a package from the OpenMANET package feed, add the feed's public signing key and refresh the package lists:

```bash
wget -O /tmp/openmanet.pub \
  https://openmanet.github.io/packages-repo/openmanet.pub

opkg-key add /tmp/openmanet.pub

opkg update
```

You can then install the package with `opkg install <package-name>` or through LuCI under **System -> Software**.

---

## Historical changes (1.6.x)

- OpenWrt `24.10` base
- Linux kernel `6.6.138`
- `mac80211` `6.12.61` (backported Wi‑Fi drivers)
- Morse Micro drivers `2.x`
- `openmanetd` (beta) manages low-level configuration and auto addressing
- Expanded filesystem increased to `4GB`
- Morse Micro MM6108 and MM8108 drivers enabled on all targets
- Built-in Wi‑Fi support on SPI-based nodes (client AP mode)
- Most Wi‑Fi driver kernel modules included by default; additional packages available via `opkg`
- Custom packages migrated to `openmanet/packages` and included via `feed.conf`
- Improved automatic GPSd configuration for Seeed-based nodes
- GNSS position source can use either a local receiver or CoT from a directly connected ATAK EUD

### Networking & Discovery

- mDNS support with reflection for easy mesh-wide discovery
  - Use `https://<hostname>.local` or `ssh root@<hostname>.local`
  - Example: `https://manet01.local`, `ssh root@manet01.local`
  - mDNS resolution only works inside the OpenMANET network and on clients that support mDNS
  - `nslookup` typically will not resolve mDNS names
  - To browse names from a node: `ubus call umdns browse` or `avahi-browse -a`
- `batctl` commands resolve hostnames (not only MAC addresses) once names propagate (can take a few minutes)
- Added a second batman-adv interface for future link bonding

### Setup Workflow Change (Reboot Required)

After the initial setup wizard, the node performs address/DHCP reservation and **must reboot** to apply it. It should reboot automatically; if it does not, reboot it manually.

### Hardware Notes

- A BCF for the Alfa AHM26108D is included, but it is **not loaded by default** and must be applied manually for now.

---

## Addressing Changes

- Fresh flash default address: `10.41.254.1` (was `10.42.0.1` on older releases)
- Verify a remote peer after obtaining a local `10.41.x.x` address
- Mesh gateways will always be within `10.41.0.0/24`
- Safe static ranges: `10.41.253.0/24` and `10.41.254.0/24` (auto addressing will not use these ranges)

After the post-wizard reboot, you may need to release/renew DHCP (or reconnect) on your device to obtain a fresh lease.

---

## Node management

The [openmanetd daemon](./openmanetd) manages node configuration and discovery.

- Automatic static IP assignment and DHCP range reservation
- Automatic gateway selection (matches gateway announcements with batman-adv best gateway)
- Periodic node announcements for topology and position sharing

---

## Example Image Names (1.6.0)

Always verify SHA256 checksums on the GitHub release page for the version you are installing. These examples are historical `1.6.0` assets:

| Filename | SHA256 |
|----------|--------|
| `openmanet-1.6.0-mm8108-ekh01-spi-squashfs-sysupgrade.img.gz` | `afa1b4a258326d4a01409e4ce99009257421bb6a31a336c071aa09d8dec4a88c` |
| `openmanet-1.6.0-rpi4-mm6108-sdio-squashfs-sysupgrade.img.gz` | `541ef7bea159bf30ae3c23c48280ce81d432269b180bb3738e742c48f31cb87d` |
| `openmanet-1.6.0-rpi4-mm6108-spi-squashfs-sysupgrade.img.gz` | `6c7087520e60b825b32d57dcedcf81d2b539c95f97fc99a9353d7c6ab566243c` |
| `openmanet-1.6.0-rpi3-mm6108-sdio-squashfs-sysupgrade.img.gz` | `f90f1b698a9466bb73f12e18522fbf04db134923761cfee6a273090abc52c5f1` |
| `openmanet-1.6.0-rpi3-mm6108-spi-squashfs-sysupgrade.img.gz` | `f82274fe7c6863901aa0a400af89ecb31acaed429094c3486b499f508b863b87` |
