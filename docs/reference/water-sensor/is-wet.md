# Is the sensor wet?

Check whether the water sensor is reporting water.

```sig
UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2).isWet()
```

## Returns

* **true** when the sensor is wet, **false** when it is dry.

## Usage notes

The decision uses the raw **raw reading** and the wet threshold (300 by
default), not the **water level** percentage:

* A **dry** sensor becomes **wet** when the reading goes **above** the
  threshold.
* A **wet** sensor becomes **dry** only when the reading falls more than
  **20 below** the threshold.

That gap stops a reading that sits right on the threshold from flickering
between wet and dry. This block takes a new reading each time it runs.

## Example

Show an umbrella while the sensor is wet.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    if (sensor.isWet()) {
        basic.showIcon(IconNames.Umbrella)
    } else {
        basic.clearScreen()
    }
    basic.pause(100)
})
```

## See also

**count sensor as wet above …**, **on sensor getting wet / drying out**, **raw reading**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
