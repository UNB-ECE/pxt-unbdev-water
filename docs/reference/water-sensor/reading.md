# Water reading

Read the raw value from the water sensor.

```sig
waterSensor.reading()
```

## Returns

* A number from **0** (dry) to **1023**: the average of several analog
  samples. With the sensor on 3.3V, a sensor in water up to its line usually
  reads a few hundred.

## Usage notes

Each call averages the number of samples set by **average … samples per
reading** (5 by default, 5 ms apart). Use this block to find the numbers for
**calibrate** and **set wet threshold**. Every reading also updates the wet/dry
state, so it can fire the **on becomes wet/dry** events.

## Example

Water sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    serial.writeValue("water", waterSensor.reading())
    basic.pause(100)
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
