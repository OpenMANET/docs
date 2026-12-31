---
layout: default
title: Mesh Video Streaming
nav_order: 12
permalink: /video
description: Watch a camera across the mesh, connect an external SRT encoder, or forward a stream between OpenMANET nodes.
---

# Video

To watch a camera from another node, open the camera node's **Settings → Video** and copy **Camera playback URL** into a compatible player. The mesh routes the stream to your device. You only need to set up a transfer if you want another node to serve the video.

The examples use **Node A** (`10.41.16.254`) for the camera and **Node B** (`10.41.32.254`) for a second node. Use your own node addresses. The URLs shown here use the default ports and paths in OpenMANET 1.9.0.

| What you want to do | Where to start |
|---|---|
| Watch A's camera on a phone connected to B | [Play the camera directly](#play-the-camera-directly) |
| Send video from an external encoder to B | [Open ingest on B](#connect-an-external-encoder) |
| Have A send its camera to B continuously | [Push from A to B](#push-from-a-to-b) |
| Have B pull A's stream only while someone watches | [Set up a relay on B](#relay-on-demand) |

A node serving a stream needs MediaMTX running. On Raspberry Pi images, the camera service stops MediaMTX if it detects no CSI sensor. This also prevents that Pi from hosting ingest or relay. A node carrying traffic for a phone watching A directly needs no camera. [Camera setup](./hardware/cameras#automatic-startup) · [Known issue #72](https://github.com/OpenMANET/packages/issues/72)

## Play the camera directly

1. Connect the viewing device to Node B. Open Node A's [Web UI](./web-ui) at `http://10.41.16.254:8080`.
2. Under **Settings → Video**, choose **Preferred transport**. SRT is the default. Choose RTSP if your player requires it.
3. Click **Save video settings**, then copy **Camera playback URL**. The displayed URL reflects the saved settings.
4. Open the URL in your player's network stream dialog. For SRT, use caller mode if prompted.

| Transport | Example playback URL on A |
|---|---|
| SRT | `srt://10.41.16.254:8890?streamid=read:rpicamera` |
| RTSP | `rtsp://10.41.16.254:554/rpicamera` |

**SRT caller latency** accepts 20–8,000 milliseconds. Leave it blank to use the player's default. The generated URL uses microseconds, so 120 ms appears as `latency=120000`.

## Connect an external encoder

Use this workflow for an encoder that can send MPEG-TS over SRT. If the encoder supplies a URL for viewers to pull instead, use [Relay on demand](#relay-on-demand).

1. On B, open **Settings → Video → SRT transfers** and click **Open ingest**.
2. Copy **Encoder publish URL** into the encoder's SRT destination. Choose caller mode and start publishing.
3. Copy **Ingest playback URL** into a viewer. Both URLs point to B. The stream ID tells B which device sends video and which receives it.

| Device | Example URL |
|---|---|
| Encoder | `srt://10.41.32.254:8890?streamid=publish:srt-ingest` |
| Viewer | `srt://10.41.32.254:8890?streamid=read:srt-ingest` |

Any publisher that can reach the open path can attempt to connect. Stop the encoder and click **Close ingest** on B when finished.

## Push from A to B

Use A's built-in camera as the publisher. B accepts one publisher at a time on the ingest path.

1. On B, click **Open ingest** and copy **Encoder publish URL**.
2. On A, under **Outgoing push**, check **Push video to a remote SRT listener**. Leave **Local camera path** blank for the built-in camera.
3. Paste B's publish URL into **Remote publish URL** and click **Save video settings**.
4. Look for **Sending** under **SRT connections** on A. Open B's **Ingest playback URL** in the viewer.

To stop, turn off push on A and save, then close ingest on B. Push is saved across restarts. If MediaMTX restarts on B, reopen ingest there.

## Relay on demand

1. On A, save SRT as the preferred transport and copy **Camera playback URL**.
2. On B, paste that URL into **Remote source URL** and click **Open relay**.
3. Open B's **Relay playback URL** in the player. With the example addresses, use `srt://10.41.32.254:8890?streamid=read:srt-relay`.

B pulls from A when a viewer connects. Click **Close relay** on B when finished. Both relay and ingest paths close when MediaMTX restarts.

## Encoder and adaptive bitrate

On the camera node, choose **Keep current resolution**, 720p, or 1080p. On images with software H.264, turn off **Hardware acceleration** to select 1440p at up to 10 fps. Save the settings. The encoder and resolution apply to all viewers the next time the camera starts.

For a variable mesh link, select SRT and check **GhostNet adaptive bitrate**. It defaults to off. Set the minimum and maximum in kbit/s and save. The initial limits are 125 and 1,100 kbit/s. The controller follows the BATMAN next hop for SRT viewers and adjusts the local camera bitrate at the selected resolution. An external encoder controls its own bitrate.

## Show the camera in ATAK

Enable **Advertise camera via CoT** on A and save. The camera announcement uses the saved playback transport. A valid position is required for the ATAK marker. You can test playback before getting a GPS fix. See [ATAK Sensor CoT](./hardware/cameras#atak-sensor-cot) for GNSS settings and multicast checks.

## Troubleshooting

- **No video across the mesh.** Try direct playback on A first. Check that the viewer can reach A and that the URL uses A's reachable address. For ingest or relay, use B's playback URL and check that the path is open.
- **SRT video stalls.** Check round-trip time and send buffer under **SRT connections**. When adaptive bitrate is active, check its target, decision, and route. Try a lower maximum bitrate if the stream competes with voice.
- **Push settings fail to save.** If the destination is invalid, check the push box to reveal the field, clear the destination, uncheck the box, and save. [Known issue #246](https://github.com/OpenMANET/openmanetd/issues/246)

To verify the mesh address and configured listener ports on the serving node, run

```sh
ip -4 addr show br-ahwlan
uci -q get 'mediamtx.@mediamtx[0].srt_address'
uci -q get 'mediamtx.@mediamtx[0].rtsp_address'
```
