---
layout: default
title: AIS Vessel Tracking in TAK
nav_order: 16
permalink: /ais-to-cot
description: Forward vessel positions from an AIS receiver to TAK on custom OpenMANET images with AISCOT.
---

# AIS to CoT

AISCOT converts vessel reports from the Automatic Identification System (AIS) into Cursor on Target (CoT) markers for TAK. You need a separate AIS receiver or decoder that sends NMEA sentences over UDP.

> **Custom firmware only in 1.9.0.** The [standard build configuration](https://github.com/OpenMANET/firmware/blob/1.9.0/boards/common/openmanet_diffconfig#L49) disables AISCOT. The [OpenMANET package](https://github.com/OpenMANET/packages/tree/24.10/utils/aiscot) is available to include in a custom build with `CONFIG_PACKAGE_aiscot=y`.

## Check your image

Run these checks on the node before configuring the gateway.

```sh
command -v aiscot
ls /etc/aiscot/aiscot.ini /etc/init.d/aiscot
```

If the binary or either file is missing, use an image built with AISCOT before continuing. An RTL-SDR alone cannot supply the decoded messages AISCOT expects.

## Connect the feed

Edit `/etc/aiscot/aiscot.ini`. These defaults accept a feed from a decoder running on the same node and send vessel markers to the TAK multicast group.

```ini
[aiscot]
LISTEN_HOST = 127.0.0.1
LISTEN_PORT = 10110
COT_URL = udp+wo://239.2.3.1:6969
SENSOR_BEACON = 0
```

For a receiver on another device, set `LISTEN_HOST` to the node’s local interface address and point the receiver at that address on UDP port 10110. Allow input from the receiver on that interface. Keep `127.0.0.1` for a local decoder.

Confirm the TAK destination before starting the service. The `udp+wo` scheme sends CoT without taking over the shared receive port used by other applications.

## Start and verify

The service is disabled by default. Enable forwarding and start it at boot.

```sh
uci set aiscot.main.enabled='1'
uci commit aiscot
/etc/init.d/aiscot enable
/etc/init.d/aiscot restart
logread -e aiscot | tail -n 40
```

With a live position report coming in, check for the vessel in TAK. If no marker appears, verify the decoder’s destination and the listener address first. Then check that TAK receives the configured [multicast traffic](./networking#multicast-on-the-mesh).

## Stop forwarding

```sh
/etc/init.d/aiscot stop
/etc/init.d/aiscot disable
uci set aiscot.main.enabled='0'
uci commit aiscot
```
