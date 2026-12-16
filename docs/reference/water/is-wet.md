# Is the sensor wet?

Check whether the water sensor is reporting water.

```sig
UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2).isWet()
```

## Returns

* **true** when the sensor is wet, **false** when it is dry.

## Usage notes

The decision uses the **water level** and the wet limit (50 % by default):

* A **dry** sensor becomes **wet** when the level goes **above** the
  limit.
* A **wet** sensor becomes **dry** only when the level falls more than
  **5 % below** the limit.

That gap stops a level that sits right on the limit from flickering
between wet and dry. This block takes a new reading each time it runs.

## Example

Show an umbrella while the sensor is wet.

```blocks
let waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
basic.forever(function () {
    if (waterSensor.isWet()) {
        basic.showIcon(IconNames.Umbrella)
    } else {
        basic.clearScreen()
    }
    basic.pause(100)
})
```

## See also

**count waterSensor as wet above …**, **on waterSensor getting wet / drying out**, **raw reading**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
