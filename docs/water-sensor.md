# Water sensor

The water sensor is the common three-wire water-level module: a strip of
exposed parallel traces with **S**, **+**, and **-** pins. The more of the
traces are under water, the higher the voltage on **S**. It connects to an
UNBdev.board pin terminal and is read with the micro:bit's own analog input;
it does not use a Click socket or the board controller.

Importing the extension does not affect a program that does not use the
water sensor blocks.

## Connect the sensor

The board's pins are on the screw terminals (or the matching gold gator-clip
contacts beside them), labelled **GND, P0, P1, P2, P8, 3.3V**.

| Sensor wire | Connects to | Pin |
|---|---|---|
| **S** | **P2** terminal | P2 |
| **+** | **3.3V** terminal | |
| **-** | **GND** terminal | |

* Power the sensor from **3.3V**, not **+5V**. On 3.3V its **S** wire never
  goes above 3.3 V, which is safe for the micro:bit pin. On 5V it can damage
  the pin.
* **P2** is the recommended terminal. Each of **P0**, **P1** and **P2** is
  also wired to a servo header, so do not use a pin whose servo header has a
  servo plugged in. **P0** also carries the micro:bit's sound output, so tones
  and music disturb the reading.
* **P8** is not offered: it cannot read an analog voltage.
* The traces corrode if left powered in water. Dip the sensor, test, and dry
  it.

## Blocks

Open the **UNBdev.board Water** category and place the create block:

* **UNBdev.board water sensor on P0/P1/P2** — creates an instance and a
  variable called **waterSensor**. Put it in **on start**.
* **raw reading** — the raw averaged reading, 0 (dry) to 1023.
* **water level (%)** — the reading as a percentage between the dry and wet
  calibration readings.
* **is waterSensor wet?** — `true` above the wet limit (a water level, 50 % by default).
* **on waterSensor getting wet / drying out** — runs code when the sensor changes state.
* **set dry and wet readings** — the raw readings that mean 0 % and 100 %.
* **count waterSensor as wet above …** — the raw reading above which the sensor counts as
  wet.
* **set waterSensor smoothing to … readings** (advanced) — how many samples each
  reading averages.

A typical program shows the level as a bar graph and beeps when the sensor
gets wet:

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

## Readings and calibration

Each reading averages several samples (5 by default, 5 ms apart), so one read
takes about 20 ms.

| Setting | Default | Meaning |
|---|---|---|
| Dry reading | `20` | Raw reading with the sensor dry; **water level** is 0 % here. |
| Wet reading | `600` | Raw reading with the sensor in water up to the line on the sensor; **water level** is 100 % here. |
| Wet limit | `50` % | Above this water level the sensor counts as wet. |
| Smoothing | `5` | Readings averaged per measurement. |

The defaults come from the ENGG 1102 water sensor test program. Every sensor
and every water sample differs, so calibrate before relying on the level:

1. Send the raw reading to the Data Viewer:

   ```blocks
   let waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
   basic.forever(function () {
       serial.writeValue("water", waterSensor.reading())
       basic.pause(100)
   })
   ```

2. Note the number with the sensor dry, then with it dipped up to its line.
3. Put those two numbers in **set dry and wet readings** at the start of the
   program. The wet limit is a percentage of that range, so it does not need
   to change when the calibration does.

Readings outside the calibration are clamped, so **water level** is always
0 to 100. Calibration readings outside 0 to 1023, or a dry reading equal to
the wet reading, are ignored and the previous calibration is kept.

## Wet and dry

A dry sensor becomes wet when the **water level** goes **above** the wet
limit (50 % by default). A wet sensor becomes dry only when the level falls
more than 5 % below the limit. That gap stops a level that sits on the limit
from firing the wet and dry events over and over. With a limit below 5 % the
gap would reach below 0 %, so the sensor then becomes dry at a level of 0 %.

MakeCode sets up the **on waterSensor …** events after **on start**, so the create
block in **on start** has made the sensor before the events use it.

**is waterSensor wet?**, **raw reading**, and **water level** all update the same state,
and so does the background check that starts with the first **on waterSensor …**
block (one reading every 100 ms). An event therefore fires once per change,
whichever of them saw it first. A handler runs in its own background fiber,
so a long handler does not stop the readings.

## Example: water level on a servo

This is the ENGG 1102 water sensor and servo test written with the extension
blocks. The servo on the Servo 2 header (P1) follows the level, and the
screen shows an umbrella while the sensor is wet.

```typescript
const waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
waterSensor.setDryAndWetReadings(20, 600)
waterSensor.setThreshold(50)
waterSensor.onWaterState(UNBdevWater.WaterState.Wet, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
})
let lastAngle = -1
basic.forever(function () {
    const level = waterSensor.level()
    const angle = Math.round(level * 180 / 100)
    serial.writeValue("water", level)
    // Ignore small changes so sensor noise does not make the servo buzz.
    if (lastAngle < 0 || Math.abs(angle - lastAngle) >= 4) {
        pins.servoWritePin(AnalogPin.P1, angle)
        lastAngle = angle
    }
    if (waterSensor.isWet()) {
        basic.showIcon(IconNames.Umbrella)
    } else {
        led.plotBarGraph(level, 100)
    }
    basic.pause(100)
})
```

The servo header gets 5 V from the power adapter, not USB, so the adapter
must be plugged in and switched on.

## Troubleshooting

| Symptom | Check |
|---|---|
| Reading stays near 0 even in water | **S** is on the terminal chosen in the create block, and **+** is on **3.3V**. |
| Reading is high when dry | The sensor is wet or dirty; dry and wipe it. |
| Reading jumps around | Increase the smoothing, and keep music and tones off **P0**. |
| Servo jitters or the board resets | The servo needs the power adapter. |
| Sad face or error code at start (JavaScript) | The `createWaterSensor` line must come **before** any `onWaterState` line. In Blocks, put the create block in **on start**. |

## Provenance

Written for UNB-ECE. The default calibration, the 3.3 V wiring, the
recommended terminal, and the troubleshooting list come from the ENGG 1102
water sensor and servo test program in `unb-tutorials`. The extension adds:

* a class whose calibration and wet/dry state belong to one sensor;
* a terminal choice limited to the analog-capable UNBdev.board terminals;
* a level in percent with clamping and a guard against equal calibration
  readings;
* hysteresis on the wet/dry decision and wet/dry events;
* block, namespace, documentation, and test names that use UNBdev.board
  terminology.

## Verification status

The block and TypeScript APIs compile against the micro:bit MakeCode target
with `unbdev-board` v0.3.0, which limits projects to micro:bit V2. `pxt test`
compiles the pure routing, level, and wet/dry tests in `test.ts`, and
`scripts/run-asserts.cjs` executes their assertions in Node; CI runs both.
Physical behavior remains **pending** and must be recorded before this module is
described as a supported sensor:

* raw readings dry and at the sensor's line on P0, P1, and P2;
* the default calibration against at least two sensor modules;
* wet and dry events firing once per change, with and without the polling
  loop;
* the interaction with music on P0 and a servo on the Servo 2 header;
* a sensor that is unplugged or wired to the wrong terminal;
* the board revision and micro:bit version used.

Until that record exists, treat the examples as API documentation, not a
hardware validation claim.
