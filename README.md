# pxt-unbdev-water

Independently importable Microsoft MakeCode extension for a resistive
water-level sensor on UNBdev.board. The sensor is the common three-wire module
with exposed parallel traces and **S / + / -** pins; its **S** wire connects
to the **P0**, **P1**, or **P2** pin terminal.

This is a sensor extension, separate from the base
[`pxt-unbdev-board`](https://github.com/UNB-ECE/pxt-unbdev-board) extension.
Like the other UNBdev.board sensor extensions it depends on the board
package, so importing it also installs that package and the project is
micro:bit V2 only. The sensor itself is read with the micro:bit's own analog
input, not the routed controller transport.

## Import

Add `https://github.com/UNB-ECE/pxt-unbdev-water` in the MakeCode Extensions
dialog. The package declares:

```json
"unbdev-board": "github:unb-ece/pxt-unbdev-board#v0.3.0"
```

## Blocks

After import, the **UNBdev.board Water** category provides:

* **UNBdev.board water sensor on P0/P1/P2** — create an instance and its
  variable.
* **raw reading** — the raw averaged reading, 0 (dry) to 1023.
* **water level (%)** — the reading scaled between the dry and wet
  calibration, 0 to 100.
* **is waterSensor wet?** — `true` above the wet limit (a water level, 50 % by default).
* **on waterSensor getting wet / drying out** — run code when the sensor changes state.
* **set dry and wet readings** and **count waterSensor as wet above …** — tune the sensor.
* **set waterSensor smoothing to … readings** (advanced) — smoothing.

A typical program:

```blocks
let waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
waterSensor.onWaterState(UNBdevWater.WaterState.Wet, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
})
basic.forever(function () {
    led.plotBarGraph(waterSensor.level(), 100)
    basic.pause(100)
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```

## Hardware

* A three-wire resistive water-level sensor module (**S**, **+**, **-**)
* **S** to the **P2** terminal (recommended), **+** to **3.3V**, **-** to
  **GND**
* Never power the sensor from **+5V**: its **S** wire would then exceed the
  micro:bit pin's 3.3 V limit
* **P1** is shared with the Servo 2 header and **P0** with the sound output;
  **P8** cannot read an analog voltage

## Context

The driver is a class whose calibration and wet/dry state belong to one
sensor. Each reading averages several samples. The wet/dry decision has a
small hysteresis band so a level on the wet limit does not flicker, and the
wet/dry events fire once per change. The defaults (dry `20`, wet `600`,
wet limit `50` %, `5` samples) come from the ENGG 1102 water sensor test
program; calibrate each sensor before relying on the level.

See [the water sensor guide](docs/water-sensor.md) for wiring, calibration,
events, a servo example, troubleshooting, and the physical verification list.

## Verification status

The extension and its routing, level, and wet/dry tests compile with
`pxt test`. That only type-checks `test.ts`, so `npm run asserts` (also run in
CI) executes its assertions in Node. Physical behavior remains pending:

* raw readings dry and at the sensor's line on P0, P1, and P2;
* the default calibration against at least two sensor modules;
* wet and dry events firing once per change;
* the interaction with music on P0 and a servo on the Servo 2 header;
* a sensor that is unplugged or wired to the wrong terminal.

Treat the examples as API documentation, not a hardware validation claim.
