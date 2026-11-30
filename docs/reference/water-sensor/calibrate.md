# Calibrate

Set the raw readings that mean dry (0 %) and fully wet (100 %).

```sig
waterSensor.calibrate(20, 600)
```

## Parameters

* **dry**: the **water reading** with the sensor dry, 0 to 1023. Default 20.
* **wet**: the **water reading** with the sensor in water up to the line on the
  sensor, 0 to 1023. Default 600.

## Usage notes

Find the two numbers by sending **water reading** to the Data Viewer with the
sensor dry, then dipped up to its line. Values outside 0 to 1023, or a dry
reading equal to the wet reading, are ignored and the previous calibration is
kept. Calibration changes only **water level**; the wet/dry decision uses
**set wet threshold**.

## Example

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
waterSensor.calibrate(15, 520)
basic.forever(function () {
    basic.showNumber(waterSensor.level())
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
