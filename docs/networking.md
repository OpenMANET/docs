---
layout: default
title: Mesh Networking and IP Addressing
nav_order: 5
permalink: /networking
description: Explains the flat OpenMANET topology, addressing plan, and how mesh gates, mesh points, DHCP, MDNS, and BATMAN-V all fit together.
---

# Networking

OpenMANET uses a single `10.41.0.0/16` LAN. A mesh point connects local clients to that LAN through the `br-ahwlan` bridge. Its address belongs to the bridge. The radios carry mesh traffic underneath it.

## How the radios work together

Every node needs a HaLow radio. Two dual-radio peers can also use 802.11ax between them. Each mesh radio uses 802.11s to peer with compatible neighbors. The LuCI BATMAN wizard enables bonding on `bat0` and prepares two member interfaces, `batmesh0` for HaLow and `batmesh1` for a second mesh radio. The second interface needs a configured radio and a matching peer before it can carry traffic.

```text
A (HaLow only) ── HaLow ── B (dual radio) ── HaLow ── C (dual radio)
                                  └────── 802.11ax ──────┘
```

A voice packet from A reaches B over HaLow. B can forward it to C over HaLow or 802.11ax. BATMAN V uses estimated throughput to select a path. Bonding does not guarantee the sum of both link speeds or an even traffic split.

1. Match mesh ID, credentials, channel and width between peers **on each band**. A 2.4 or 5 GHz hotspot for phones is a separate service.
2. Run `batctl meshif bat0 interface` to check active members and `batctl meshif bat0 neighbors` to see direct peers on each radio.
3. Run `batctl meshif bat0 originators` to check the selected next hop and outgoing interface for a remote node. Test traffic in both directions.

Use the [HaLow channel scanner](./halow-scanner) to compare noise at each site before choosing a channel.

## Flat Mesh Domain for Every Use

Mesh points and gateways share the same subnet. Gateway addresses are in `10.41.0.0/24`, for example `10.41.0.1`.

**Every mesh point runs its own DHCP server.** Sixteen leases are handed out locally per node (`start 351`, `limit 16` by default). Tablets, TAK devices, or laptops plugged in via Ethernet or Wi-Fi still receive an address when the mesh gate is offline.

**The mesh is one broadcast domain.** Because `bat0`, `eth0`, and the local AP ports sit inside the same bridge, clients see a single flat LAN no matter which node they use. This makes service discovery painless and lets multicast applications work across hops.

Example from `/etc/config/network` on a mesh point:

```sh
config device
	option name 'br-ahwlan'
	option type 'bridge'
	list ports 'eth0'
	list ports 'bat0'
```

---

## Addressing (Fresh Flash vs. After Setup)

**Fresh flash address:** a newly flashed node starts at `10.41.254.1`.

**After the initial wizard:** `openmanetd` reconciles addressing by asking other nodes to announce their IP/DHCP ranges, then reserves a static IP (and DHCP range) that is not in use. The node will reboot to apply the reserved settings.

**Client hint:** a `10.41.x.x` lease confirms local addressing. Check a remote peer to verify the mesh path. After the node reboots post-setup, you may need to release/renew DHCP (or reconnect) so your device gets a fresh lease.

**Safe static ranges:** you can safely assign static IPs within `10.41.253.0/24` and `10.41.254.0/24`. Auto addressing will not use those ranges.

---

## Mesh Gate = Router + NAT

**Router mode is mandatory.** Bridge mode and the HaLow AP wizard were removed in this release. The mesh gate always NATs the mesh into whatever upstream you plug into `eth0` (Starlink, LTE modem, hotel Wi-Fi, etc.).

**MANET vs. uplink separation.** The HaLow/BATMAN side stays on `10.41.0.0/16`. Your uplink continues to use whatever addressing the upstream network provides (DHCP on `wan`). The gate performs NAT and DNS forwarding between the two, keeping the MANET insulated from the outside network.

**Only one mesh gate today.** Multiple gates will return in a future release, but for now run a single router so default routes are predictable. Remember to reboot after running the initial configuration wizard so firewall, BATMAN, and Alfred services all restart cleanly.

---

## Client Access per Mesh Point

**Ethernet or Wi-Fi both work.** Every mesh point exposes `br-ahwlan` over the onboard Ethernet jack and an auxiliary 2.4/5 GHz AP. Pick whichever interface matches your end-user device.

**Unique SSIDs per radio.** Give each node a distinct SSID in the 2.4/5 GHz bands (e.g., `manet01-24G`, `manet02-24G`). That prevents clients from roaming to a distant node when you are diagnosing a specific radio.

**Always-on DHCP.** Because each node serves leases locally, clients retain connectivity even in a disconnected “dark” site where the mesh gate or upstream is unreachable.

**mDNS across the mesh.** OpenMANET supports mDNS reflection so you can reach nodes by name from anywhere on the mesh (on clients that support mDNS): `https://manet01.local` or `ssh root@manet01.local`.

To list mDNS names from a node:
- `ubus call umdns browse`
- `avahi-browse -a`

Note: `nslookup` typically will not resolve mDNS names.

**Hostname-aware BATMAN tools.** `batctl` commands will resolve device hostnames (instead of only MAC addresses) after a few minutes for names to propagate.

---

## Multicast on the mesh

The 1.9.0 LuCI wizard defaults to classic flooding (`multicast_mode=0`). Broadcasts and flooded multicast can consume airtime on several links even when unicast traffic selects a single next hop. A good ping to one neighbor does not establish that every listener receives voice on time.

Check an upgraded node with `batctl meshif bat0 multicast_mode`. A disabled result means multicast optimization is off and flooding is in use. Existing configurations can differ from wizard defaults.

### HaLow forwarding

Upgrades disable native 802.11s forwarding when the HaLow mesh interfaces are bound to active BATMAN interfaces and BATMAN handles mesh forwarding. The migration preserves the global setting when a HaLow mesh has a standalone or ambiguous binding. The daemon also synchronizes forwarding when you save eligible HaLow radio settings. [Packages #68](https://github.com/OpenMANET/packages/pull/68) · [openmanetd #243](https://github.com/OpenMANET/openmanetd/pull/243)

Check the global setting with `uci -q get mesh11sd.mesh_params.mesh_fwding`. A value of `0` means native forwarding is disabled. A radio save can currently set this value even when the configured BATMAN master is inactive. [Known issue](https://github.com/OpenMANET/openmanetd/issues/245)

## Why This Design?

This scheme intentionally hides complexity:

- Flat addressing and MDNS avoid the need for static routes or manual DNS.
- Local DHCP on every mesh point ensures a client-friendly experience even when nodes are disconnected from the mesh gate.
- NAT on the single mesh gate keeps the MANET isolated from whatever upstream you plug into it, ensuring the upstream network does not need any config changes.

Flash **all nodes** when upgrading to the latest OpenMANET so every device shares the same addressing plan and BATMAN-V stack.

---

## Troubleshooting

### See What BATMAN Thinks Is On The Mesh

Use `batctl dc` to view the distributed ARP table. This is a quick way to confirm which nodes/clients are currently visible on the mesh, along with their IPs and “last seen” time (and, after hostname propagation, their hostnames):

```sh
root@manet01:~# batctl dc
[B.A.T.M.A.N. adv 2024.3-openwrt-6, MainIF/MAC: wlan0/2c:c6:82:8a:2b:ca (bat0/9a:c2:84:47:71:98 BATMAN_V)]
Distributed ARP Table (bat0):
          IPv4             MAC        VID   last-seen
 *       10.41.0.1 manet01_br-ahwlan   -1      0:09
 *    10.41.88.231 manet02_br-ahwlan   -1      1:54
 *     10.41.0.111 0e:12:80:92:f7:dc   -1      0:39
 *   10.41.254.229 manet03_br-ahwlan   -1      0:38
```

In the output above, entries ending in `_br-ahwlan` are mesh nodes; entries shown as raw MAC addresses are typically end user devices behind a node.

### Browse mDNS Services

Use `avahi-browse -a` to see mDNS-advertised hostnames and services currently visible on the mesh:

```sh
root@manet01:~# avahi-browse -a
+ br-ahwlan IPv6 manet02                                       _ssh._tcp            local
+ br-ahwlan IPv4 manet03                                       _ssh._tcp            local
+ br-ahwlan IPv4 manet02                                       _ssh._tcp            local
+ br-ahwlan IPv6 manet02                                       _http._tcp           local
+ br-ahwlan IPv4 manet03                                       _http._tcp           local
+ br-ahwlan IPv4 manet02                                       _http._tcp           local
+ br-ahwlan IPv6 manet02 [c6:2a:60:bd:a5:6e]                   _workstation._tcp    local
+ br-ahwlan IPv4 manet03 [b2:95:f1:69:d9:0a]                   _workstation._tcp    local
+ br-ahwlan IPv4 manet03 [b8:27:eb:6c:45:ac]                   _workstation._tcp    local
+ br-ahwlan IPv4 manet02 [c6:2a:60:bd:a5:6e]                   _workstation._tcp    local
+ br-ahwlan IPv6 MacBook Air (3)                               _companion-link._tcp local
+ br-ahwlan IPv4 MacBook Air (3)                               _companion-link._tcp local
+ br-ahwlan IPv6 7A55CB537445@MacBook Air (3)                  _raop._tcp           local
+ br-ahwlan IPv4 7A55CB537445@MacBook Air (3)                  _raop._tcp           local
+ br-ahwlan IPv6 MacBook Air (3)                               _airplay._tcp        local
+ br-ahwlan IPv4 MacBook Air (3)                               _airplay._tcp        local
```

---

## Quick Reference

| Component   | Key Details |
|-------------|-------------|
| Fresh Flash | Node starts at `10.41.254.1` before the wizard |
| Mesh Gate   | Router-only, NAT enabled, static IP in `10.41.0.0/24`, DHCP/DNS for the mesh, WAN via DHCP |
| Mesh Point  | Reserved static `10.41.xxx.1`, local DHCP, bridges `bat0` + `eth0` + local AP |
| Client Link | Connect via Ethernet or unique 2.4/5 GHz SSID on each node |
| Discovery   | mDNS (`hostname.local`) + service announcements across the mesh |
| Routing     | 802.11s + BATMAN V over HaLow, optionally bonded with Wi-Fi 6 |
