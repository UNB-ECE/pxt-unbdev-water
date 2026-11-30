# Create a water sensor

Create a water-level sensor on a UNBdev.board pin terminal.

```sig
UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
```

## Parameters

* **terminal**: The terminal the sensor's **S** wire is connected to, **P0**,
  **P1**, or **P2**. **P2** is the default and the recommended choice.

## Usage notes

The block creates a variable that holds the sensor. Connect **+** to the
**3.3V** terminal and **-** to **GND**; never power the sensor from **+5V**.
**P1** is shared with the Servo 2 header and **P0** with the sound output, so
use them only when those are free. **P8** cannot read an analog voltage and is
not offered.

## Example

Water sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    basic.showNumber(waterSensor.level())
    basic.pause(500)
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
