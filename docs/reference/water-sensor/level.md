# Water level

Read the water level as a percentage of the calibrated range.

```sig
waterSensor.level()
```

## Returns

* A whole number from **0** to **100**: 0 at the dry calibration reading, 100
  at the wet calibration reading.

## Usage notes

The level is a straight line between the two calibration readings (20 and 600
by default). Readings below dry give 0 and readings above wet give 100. Use
**calibrate** with your own sensor's numbers so the level uses its full range.

## Example

Water sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    led.plotBarGraph(waterSensor.level(), 100)
    basic.pause(100)
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
