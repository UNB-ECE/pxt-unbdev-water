# Water level

Read the water level as a percentage of the calibrated range.

```sig
UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2).level()
```

## Returns

* A whole number from **0** to **100**: **0** at the dry calibration reading,
  **100** at the wet calibration reading.

## Usage notes

The level is a straight line between the dry and wet readings from **set dry and wet readings** (dry 20
and wet 600 by default):

```
level % = (reading - dry) × 100 / (wet - dry)
```

Readings below dry give **0** and readings above wet give **100**, so the
level is always 0 to 100 and fits **plot bar graph** with a maximum of 100.
Calibrate with your own sensor's numbers so the level uses its full range.

## Example

Show the level as a bar graph on the LED screen.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    led.plotBarGraph(sensor.level(), 100)
    basic.pause(100)
})
```

## See also

**raw reading**, **set dry and wet readings**, **is sensor wet?**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
