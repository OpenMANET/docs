---
layout: home
title: OpenMANET
nav_order: 1
permalink: /
description: OpenMANET requires Wi-Fi HaLow (802.11ah) on every mesh node. Supported nodes can add Wi-Fi 6 (802.11ax) through batman-adv.
---

# OpenMANET

**OpenMANET** turns supported OpenWrt devices into a mobile ad hoc network (MANET). Phones, tablets and computers connect over local Wi-Fi or Ethernet to share voice, maps and video without an internet connection.

**Every OpenMANET mesh node requires Wi-Fi HaLow (802.11ah).** OpenMANET supports two radio configurations.

- **HaLow only** uses HaLow for all wireless mesh links.
- **HaLow + Wi-Fi 6 (802.11ax)** adds a second mesh link between compatible dual-radio nodes. batman-adv bonds both interfaces into one mesh.

OpenMANET does not support 802.11ax-only mesh nodes.

## Start here

1. [Choose hardware](./hardware) and [match the firmware](./firmware) to the board, radio and interface.
2. [Set up each node](./initial-setup.html) and [check the mesh path](./networking#how-the-radios-work-together).
3. Open the [Web UI](./web-ui) to configure [push-to-talk voice](./comms), [position sharing](./gnss) or a [camera](./hardware/cameras).

For changes since 1.8.1, see [What's new in 1.9.0](./firmware#release-190).

## Features by platform

| Hardware    | Core Network | Camera | Comms | BLOS | Web UI | Notes |
|-------------|--------------|--------|-------|------|--------|-------|
| Pi 4         | ✅           | ✅     | ✅    | ✅   | ✅     | CSI camera support through libcamera and MediaMTX |
| Venice      | ✅           | ❌     | ✅    | ✅   | ✅     |      |
| Zero 2 W        | ✅           | ✅     | ❓    | ❓   | ✅     | Have not tested well for comms or BLOS |
| Pi 3B        | ✅           | ✅     | ❓    | ❓   | ✅     | Have not tested well for comms or BLOS |
| HaLowLink2  | ✅           | ❌     | Web only | ✅   | ✅     | No OpenVLM support |
| HT-HD01V2   | ✅           | ❌     | ❌    | ❌   | ✅     | Comms and BLOS not supported |

> HaLowLink 2 and Heltec HT-HD01 V2 have limited storage. Check the features included in your image before choosing a node for voice or video.

## Check your connection

A `10.41.x.x` lease shows that your device has a local address. To check connectivity beyond your own node, open a second node by IP or hostname. See [Troubleshooting](./troubleshooting) if it is unreachable.

## 📡 Range Testing  
Want to see how OpenMANET performs in the field?  
Check out the dedicated **[Wi-Fi HaLow Range Testing](./range-testing.html)** page for detailed results, images, and notes from real-world testing.

---
