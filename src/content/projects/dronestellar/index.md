---
title: Dronestellar
summary: "Airports for drones: shared stations where any delivery operator's drones can land, charge and launch. Designed in CAD and tested in simulation."
date: 2026-09-20
period: 2026 · Started at the Singapore Defence Tech Hackathon
role: Station design, simulation and operator workflow
stage: Concept · CAD + simulation, hardware not yet built
tools: [Fusion 360, MATLAB, Python, JavaScript, Docker]
tags: [Drone delivery, Mechanical design, Systems engineering, Simulation]
featured: true
order: 1
status: published
highlights:
  - value: "3"
    label: Dock formats designed
  - value: "45"
    label: Drones launched in 79.75 s (simulated)
  - value: "80"
    label: Automated tests passing
cover:
  src: ./site-overview.png
  alt: Simulated Dronestellar site in Jurong West, Singapore, with labelled drone docks spread across an open lot beside industrial buildings
media:
  - type: video
    src: /media/dronestellar/delivery-launch-landing.mp4
    poster: /media/dronestellar/delivery-launch-landing-poster.jpg
    alt: Animation of a delivery drone carrying a parcel launching from a Dronestellar dock at a solar farm, then returning, landing and moving into a covered bay
    caption: "A delivery drone launches with a parcel, returns, lands and is moved into a covered bay."
    loop: false
  - type: image
    kind: render
    src: ./hexacopter-dock-sim.png
    alt: Simulated hexacopter dock JUR-H02 with a central landing pad and four covered bays
    caption: "Dock JUR-H02: a central landing pad with covered bays on each side."
  - type: image
    kind: render
    src: ./p1-dock-cutaway.png
    alt: P1 dock cutaway showing its two-level storage arrangement and central launching pad
    caption: "P1 dock: eight drones across two levels, arranged around a launch pad."
  - type: image
    kind: render
    src: ./compact-dock.png
    alt: Compact docking station CAD concept with four aircraft positions
    caption: "Compact dock: four positions for smaller delivery drones."
  - type: image
    kind: render
    src: ./hexacopter-dock.png
    alt: Hexacopter docking station CAD concept with two independent multirotor pads
    caption: "Hexacopter dock: two independent pads for larger multirotor drones."
  - type: video
    src: /media/dronestellar/site-launch-simulation.mp4
    poster: /media/dronestellar/site-launch-poster.jpg
    alt: Twelve-second Dronestellar simulation clip showing drones departing from multiple docking stations
    caption: "The operator approves a launch and drones leave several docks at once."
    loop: false
---

## Problem

Today, every drone delivery company builds its own base, often called a nest, and the costs add up. Before a single delivery takes off, each operator has to:

1. **Find a site:** deal with a landlord or retailer for the space. One [Wing nest in Bentonville](https://dronexl.co/2026/10/06/wing-walmart-bentonville-drone-nest-permit/) takes 27 parking spaces.
2. **Win approval:** every site needs noise studies, public consultation and answers to objections.
3. **Build the hardware:** pads, chargers and power, which many drone startups don't have the capital for.
4. **Run it:** crews on site to load, charge and check the drones, which adds to the cost of every flight.

Every company that wants to fly drones commercially goes through all of this just to get started, however good its drones are. It's as if every airline had to build its own airport.

### Bases near homes get refused, mostly over noise

- In Dublin, Manna was [refused permission for a hub in Dundrum](https://www.irishtimes.com/business/2026/06/16/mannas-plans-for-dundrum-drone-delivery-hub-blocked/) after 216 objections, mostly about noise. It had already been refused permission to keep its hubs in Blanchardstown and Coolmine, and in June 2026 it [paused all its drone deliveries in Ireland](https://www.irishtimes.com/business/2026/06/19/manna-announces-strategic-pause-that-grounds-drone-deliveries-in-ireland/), pointing to planning refusals.
- In Darlington, Amazon Prime Air was given only temporary permission and [cut its planned flights from 21 to 10 an hour](https://dronexl.co/2025/12/01/amazon-uk-drone-delivery-plans-cut-in-half).
- In Kirkwood, Missouri, the council [did not approve an 18-drone Wing nest](https://www.firstalert4.com/2026/10/16/kirkwood-rejects-delivery-drone-permit/) after residents raised noise and privacy concerns.
- In Fort Wright, Kentucky, the city paused commercial drone flights and [proposed rules](https://linknky.com/news/2026/08/07/fort-wrights-proposed-drone-regulations-could-signal-wider-changes/) that would limit drone stations to industrial zones.

### The scale

PwC estimates there could be [up to 900,000 drones in UK skies by 2030](https://www.pwc.co.uk/intelligent-digital/drones/skies-without-limits-2022.pdf). They will all need somewhere to land and recharge.

## What operators ask for

A head of operations at a commercial drone delivery company told me what they look for in ground infrastructure:

> - Minimize the need for human intervention.
> - Make deliveries safer and more efficient.
> - Reduce manufacturing and infrastructure costs.
> - Allow drone stations to be easily replicated on a large scale.
> - Optimize battery charging systems and energy consumption.

## The idea

One shared site equipped with docking stations for every operator, just like an airport.

1. **Secure the site:** find a site, get it approved and open docking slots for operators.
2. **Build and run it:** the docking station hardware, with precision landing assistance.
3. **Operators plug in:** their drones are integrated based on their size and footprint.

What operators get:

- **Free from approval cycles:** sites and docking hardware are ready to use, which makes it easier to scale.
- **Fly from day one:** no site to find and fight for.
- **No base to build:** they use the shared station instead of building a hub of their own.

### How it compares

Wing, Zipline, Amazon Prime Air and Manna build bases for their own drones. Drone mailboxes such as Valqari and Arrive AI are where parcels arrive, and a DJI Dock holds a single drone, mainly for inspection. Dronestellar is aimed at the gap between them: one approved site whose docks any operator's delivery fleet can use.

## What I've built so far

The project started at the Singapore Defence Tech Hackathon, where I designed the docks, built the simulation and worked out how an operator would run a network of stations. The hardware hasn't been built yet.

### Docks

I used Fusion 360 to design three dock layouts: two independent hexacopter pads, a compact dock for four drones, and a two-level P1 dock that holds eight. They test how bays, charging and launch access fit together for different drone sizes.

### Simulation

A Python backend tracks every simulated drone and station, and a browser console gives the operator controls and a 3D view of the whole site. I used MATLAB for the geometry and flight profiles. The demo runs in a browser on any computer, and there's a Docker package for Apple Silicon.

### How a station runs

- Readiness decides the launch: each drone has battery, comms, sensor and temperature readings. If one fails inspection, the drone stays on the ground and the operator sees why.
- Departures and arrivals are coordinated: in standard mode, drones waiting to land get priority. Rapid mode favours departures from independent docks, with holding time limited by the drones' endurance.
- Drones can land at another station: the operator can send a drone to a different compatible site; the software reserves a bay there and handles the handover.
- Weather is checked: a thunderstorm stops launches at the affected site until it clears.

The radar replay in the simulation uses simulated data from the Swarmbreakers team. The radar detection is their work; I connected it to the operator console.

## Testing

80 automated Python tests pass, covering launches, parallel launches, landing advice, handovers, traffic messages, the HTTP interface and weather controls.

| Area | What the tests show |
| --- | --- |
| Launch permissions | Drones on hold, or with an out-of-date readiness check, can't be launched. |
| Parallel launches | Independent docks launch at the same time within shared limits. |
| Recovery and handover | A drone is transferred, lands at the new site and is cleared again there. |
| Weather | A thunderstorm stops launches at that site; clearing it allows them again. |
| Repeated commands and dropouts | Duplicate requests and lost connections are handled correctly. |

Starting with a fully ready fleet, clear weather and empty airspace, all **45 drones took off within 79.75 seconds** of simulated time.

## Next steps

Everything so far is designed and simulated. The next step is a bench prototype of the dock and charging mechanism, so that battery handling, health checks and precision landing can be tested on real hardware, followed by a first pilot site.
