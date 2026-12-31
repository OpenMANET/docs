---
layout: home
title: Wi-Fi HaLow Mesh Radio Documentation
nav_order: 1
permalink: /
description: Choose Wi-Fi HaLow hardware, download OpenMANET firmware, and set up your first mesh node. Find guides for networking, ATAK, push-to-talk, video, and GPS.
---

{% include intro.html %}

## How the mesh works

Each OpenMANET node needs **Wi-Fi HaLow (802.11ah)**. Phones, tablets, and computers connect to a nearby node over local Wi-Fi or Ethernet.

- **HaLow only** uses HaLow for all wireless mesh links.
- **HaLow + Wi-Fi 6** adds a second link between compatible dual-radio nodes. `batman-adv` bonds both interfaces into one mesh. Wi-Fi 6 (802.11ax) alone cannot form an OpenMANET mesh.

[Check the mesh path](./networking#how-the-radios-work-together), then use the [Web UI](./web-ui) to configure [push-to-talk voice](./comms), [position sharing](./gnss), or [video streaming](./video).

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

## Range testing
{: id="-range-testing" }

See [Wi-Fi HaLow range tests](./range-testing.html) for photos, results, and field notes.
