# What-If episode bank (space / Earth science — best fit for procedural 3D)
Mark each as ✅ when published; check facts before scripting.

1. ✅ The Moon vanished (EP01) — tides ≈⅓, tilt stability, recession 3.8 cm/yr
2. Earth stopped spinning for one second
3. The Sun went out (the first 8 minutes 20 seconds)
4. Earth had rings like Saturn
5. A tunnel straight through Earth
6. Jupiter replaced the Moon
7. The ozone layer disappeared
8. All polar ice melted
9. A 1 km asteroid hit the Gulf of Thailand
10. Earth had two moons
11. ✅ Yellowstone supervolcano erupted (EP03) — USGS 1 in 730,000/yr, not overdue, ≈1 m ash nearby (Mastin 2014)
12. ✅ A tennis-ball-sized black hole appeared on Earth (EP02) — 3.8 Earth masses, ≈8 min free-fall, lensed disk
13. Oxygen vanished for 5 seconds
14. Earth shrank to half its size
15. Mars had oceans again
16. A day lasted 48 hours
17. Earth's magnetic field flipped
18. You fell into Jupiter
19. Earth warmed 10 °C
20. Earth orbited 10 % closer to the Sun
21. Everyone jumped at once
22. The Sahara turned green
23. The biggest meteor shower ever
24. Plate tectonics stopped
25. The Moon came twice as close
26. A neutron star passed the Solar System
27. Earth had no axial tilt
28. All ocean water disappeared
29. A rogue planet flew through
30. The Sun became a red dwarf

Reusable rigs: film-template.html (EP01) — Earth (+season/ice/heat/city uniforms), Moon (+crack), shards, dust, tide envelope, axis, orbit rings, sun sprite, stars/milky way.

blackhole-lens-template.html (EP02) — ray-marched Schwarzschild lens pass over the rendered scene (+ Doppler accretion disk, mirrored secondary images), Earth collapse (vertex funnel + glowing worley fractures), CPU spiral debris, tennis ball (parametric seam), foreground pass for objects in front of the hole.
landscape-eruption-template.html (EP03) — NATURE look: CPU fbm heightfield with caldera/lake, instanced pines, GPU billboard puff systems (steam, eruption column + umbrella, pyroclastic ring, lava jets, ash fall, geyser), lightning, procedural town with rising ash, real globe from NASA Blue Marble (assets/nasa via unpkg three-globe mirror) with a jet-stream ash plume.
