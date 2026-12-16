# Create a water sensor

Create a water-level sensor on a UNBdev.board pin terminal.

```sig
UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
```

The block makes a variable called **waterSensor** that holds the water sensor. All
the other water sensor blocks use that variable.

## Parameters

* **terminal**: the terminal the sensor's **S** wire is connected to: **P0**,
  **P1**, or **P2**. **P2** is the default and the recommended choice.

## Returns

* A water sensor. It starts with the default calibration (dry 20, wet 600) and
  wet limit (50 %).

## Wiring

| Sensor pin | UNBdev.board terminal |
|---|---|
| **S** | **P2** (or the terminal chosen in the block) |
| **+** | **3.3V** |
| **-** | **GND** |

* Power the sensor from **3.3V**, never **+5V**: on 5V its signal can damage
  the micro:bit pin. The water sensor does **not** go in a servo header.
* Each of **P0**, **P1** and **P2** is also wired to a servo header. Do not
  use a pin whose servo header has a servo or other device plugged in.
* **P0** also carries the micro:bit's sound, so tones and music disturb the
  reading.
* **P8** cannot read an analog voltage and is not offered.

## Put it in on start

Place this block in **on start**, before anything else uses **waterSensor**. The
**on waterSensor getting wet / drying out** blocks are set up after **on start** finishes,
so the sensor already exists when they start.

## Example

Show the water level as a number.

```blocks
let waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
basic.forever(function () {
    basic.showNumber(waterSensor.level())
    basic.pause(500)
})
```

## See also

**raw reading**, **water level**, **set dry and wet readings**, **count waterSensor as wet above …**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
