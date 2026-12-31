---
layout: default
title: HaLow Channel Scanner
nav_order: 15
permalink: /halow-scanner
description: Compare Wi-Fi HaLow channel noise with an RTL-SDR before choosing a mesh channel.
---

# HaLow channel scanner

Use `halow-scanner` to compare background noise across Wi-Fi HaLow channels at a site. The scanner ranks channels from quietest to loudest. **It never changes the mesh channel.**

## What you need

- A separate USB RTL-SDR receiver and an antenna for the band you plan to measure. The node’s HaLow radio handles the mesh link.
- Exclusive access to the receiver. If [ADS-B to CoT](./adsb-to-cot) is using the same dongle, pause `dump1090` for the scan or use a second receiver. Resume any paused service afterward.

## Install the scanner

OpenMANET 1.9.0 builds the scanner as an optional package. The 24.10 feeds include it for `aarch64_cortex-a53` and `aarch64_cortex-a72`. Check your node’s configured feeds over SSH.

```sh
opkg update
opkg list | grep '^halow-scanner '
```

If the package appears, install it and check the available options.

```sh
opkg install halow-scanner
halow-scanner --help
```

If the list is empty, check for feed errors and run `opkg print-architecture`. Use a package built for your node’s architecture.

## Compare channels

This example scans 2 MHz channels in the US channel plan. Set `-r` to your region and `-b` to the channel width in MHz. The mesh stays online during this scan.

```sh
halow-scanner -r US -b 2
```

Read **Rank** alongside **Ch**, **Freq(MHz)** and **BW(MHz)**. Rank 1 is the quietest channel in this scan. The noise values are relative estimates. At the default 2.4 MHz sample rate, a 4 or 8 MHz scan covers only part of each channel.

Repeat the scan at both ends of the link. Choose a channel that ranks well at both sites, then match the channel and width on all peers. [Verify the mesh path](./networking#how-the-radios-work-together) before comparing performance.

## Exclude your own transmissions

A nearby transmitter can skew the results. The optional `--radio` flag temporarily shuts down one HaLow radio while the RTL-SDR measures noise.

> **Connect over Ethernet or a local console first.** Stopping the selected radio interrupts every connection using it, including an SSH session over that radio.

Check the wireless device names and types.

```sh
uci show wireless | grep -E '=(wifi-device)$|\.(type|band)='
```

Look for a device with type `morse` or band `s1g`. Replace `radio0` below with that device’s name.

```sh
halow-scanner --radio radio0 -r US -b 2
```

On exit the scanner brings a previously active radio back up and leaves a previously disabled one down. If cleanup fails and the radio was active, run `wifi up radio0` with the same device name.

[Scanner package and source](https://github.com/OpenMANET/packages/tree/24.10/utils/halow-scanner)
