---
title: Dronestellar
summary: "Airports for drones. Shared, ready to operate drone stations for commercial delivery and inspection service providers."
date: 2026-09-20
period: 2026 · Started at the Singapore Defence Tech Hackathon
tools: [Fusion 360, MATLAB, Python, JavaScript, Docker]
tags: [Drone delivery, Mechanical design, Systems engineering, Simulation]
featured: true
order: 1
status: published
cover:
  src: ./site-overview.png
  alt: Simulated Dronestellar site with drone docking stations spread across an open lot beside industrial buildings
media:
  - type: video
    src: /media/dronestellar/delivery-launch-landing.mp4
    poster: /media/dronestellar/delivery-launch-landing-poster.jpg
    alt: Animation of a delivery drone carrying a parcel launching from a docking station at a solar farm, then returning, landing and moving into a covered bay
    caption: "Land, charge, relaunch."
    loop: false
  - type: video
    src: /media/dronestellar/site-launch-simulation.mp4
    poster: /media/dronestellar/site-launch-poster.jpg
    alt: Simulation clip showing drones departing from multiple docking stations
    caption: "Operator approves and station does the rest."
    loop: false
  - type: image
    kind: render
    src: ./p1-dock-cutaway.png
    alt: Cutaway CAD render of a two-level docking station arranged around a central launch pad
    caption: "8 drones, 2 levels."
  - type: image
    kind: render
    src: ./compact-dock.png
    alt: Compact docking station CAD concept with four drone positions
    caption: "4 drones under the same docking station."
  - type: image
    kind: render
    src: ./hexacopter-dock.png
    alt: Docking station CAD concept with two independent landing pads for larger multirotor drones
    caption: "For delivery drones of large footprints."
  - type: image
    kind: render
    src: ./hexacopter-dock-sim.png
    alt: Simulated docking station with a central landing pad and covered bays on each side
    caption: "A docking station in the simulated station network."
---

## The problem

**Today, every operator builds its own drone base. And the costs associated with that are substantial.**

The absolute pain points every company needs to go through (and startups even die from it):

1. **Find a site:** Deal with a landlord or retailer to find the perfect space ([One Wing nest takes 27 parking spaces](https://dronexl.co/2026/10/06/wing-walmart-bentonville-drone-nest-permit/))
2. **Win approval:** Every site needs noise studies, consultation, objections for every small operation they plan.
3. **Technical development:** Drone based startups and service providers don't always have the capital to build ground station hardware.
4. **Run it:** These sites need crew at all times for the drones to function which individually adds on to cost of operation.

Every company that wants to fly drones commercially has to go through all of this to just get started, doesn't matter how good their drone technology is.

## The proof

**Bases near homes get refused, mostly over noise.**

- **Ireland:** [Manna paused all deliveries, blaming planning](https://www.irishtimes.com/business/2026/06/19/manna-announces-strategic-pause-that-grounds-drone-deliveries-in-ireland/) [and moved to US](https://techcrunch.com/2026/07/08/autonomous-drone-delivery-startup-manna-plots-major-u-s-expansion/)
- **Darlington:** [Two-pad plan refused over noise. Flights halved](https://dronexl.co/2025/12/01/amazon-uk-drone-delivery-plans-cut-in-half)
- **Kirkwood, Missouri:** [18-drone nest dropped. With concerns of noise and privacy](https://www.firstalert4.com/2026/10/16/kirkwood-rejects-delivery-drone-permit/)
- **Fort Wright, Kentucky:** [Proposed: industrial zones only](https://linknky.com/news/2026/08/07/fort-wrights-proposed-drone-regulations-could-signal-wider-changes/)

## What operators ask for

What a head of operations at a commercial drone delivery company asks for in terms of ground station:

> - Minimize the need for human intervention.
> - Make deliveries safer and more efficient.
> - Reduce manufacturing and infrastructure costs.
> - Allow drone stations to be easily replicated on a large scale.
> - Optimize battery charging systems and energy consumption.

## The scale

Up to **900,000 drones in UK skies by 2030** ([PwC, Skies Without Limits v2.0](https://www.pwc.co.uk/intelligent-digital/drones/skies-without-limits-2022.pdf)). These drones will need a place to recharge and land.

## The solution

**One shared site equipped with docking stations for every operator, just like airports.**

- **We secure the site:** Securing a site and opening docking slots for operators to dock their drones.
- **We build and run it:** Docking station hardware, precision landing assistance from our end.
- **Operators plug in:** We work to integrate drones based on their footprint.

### What operators get

- **Free from approval cycles:** With ready to operate sites and docking station hardware, it becomes an attractive advantage to scale.
- **Fly from day one:** No site to find and fight for.
- **No base to build:** Pay per drone, not for the whole hub.

## How it works

**Land, charge, relaunch.**

1. Lands itself
2. Charges in the bay
3. Launches again

These docking stations are an integration of hardware and software that allows a drone to land, launch and recover safely without relying on technical crew for every operation. They can work with more than one drone at a time.

## Health checks for safe flights

**Every drone is checked before it flies.**

1. **In the bay:** Battery, link, sensors, seating, charge.
2. **At the opening:** Motor and rotor check.
3. **Launch or hold:** A failed check keeps it on the ground.

## What I've built

**A working Command and Control (C2) system for a simulated station network.**

Every launch and landing is approved in the C2, then checked by the docking engine.

### C2 in action

**Operator approves and station does the rest.**

1. Operator approves launch
2. C2 suggests a station
3. Lands, ready again

Readiness holds · Weather holds · Cross-site handover · Maintenance scans · Partner radar feed

The partner radar feed uses simulated radar data from the Swarmbreakers team.

## Dock designs

Three dock designs, in CAD: 8 drones on 2 levels, 4 drones under the same docking station, and a dock for delivery drones of large footprints.
