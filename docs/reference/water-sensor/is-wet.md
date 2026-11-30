# Is wet

Check whether the water sensor is reporting water.

```sig
waterSensor.isWet()
```

## Returns

* **true** when the sensor is wet, **false** when it is dry.

## Usage notes

A dry sensor becomes wet when the reading goes above the wet threshold (300 by
default). A wet sensor becomes dry only when the reading falls more than 20
below the threshold, so a reading sitting on the threshold does not flicker
between the two. This block takes a new reading each time it runs.

## Example

Water sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    if (waterSensor.isWet()) {
        basic.showIcon(IconNames.Umbrella)
    } else {
        basic.clearScreen()
    }
    basic.pause(100)
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
