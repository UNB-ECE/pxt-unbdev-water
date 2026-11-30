# Set wet threshold

Set the raw reading above which the water sensor counts as wet.

```sig
waterSensor.setThreshold(300)
```

## Parameters

* **threshold**: a raw reading from 0 to 1023. Default 300. Values outside
  that range are ignored.

## Usage notes

Choose a number between your dry and wet readings. A lower threshold reacts to
a few drops; a higher one waits until more of the sensor is under water. A wet
sensor becomes dry again only when the reading falls more than 20 below the
threshold.

## Example

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
waterSensor.setThreshold(150)
waterSensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
    basic.showIcon(IconNames.Umbrella)
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
