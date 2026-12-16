# Set dry and wet readings

Set the raw readings that mean dry (0 %) and fully wet (100 %).

```sig
UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2).setDryAndWetReadings(20, 600)
```

## Parameters

* **dry**: the **raw reading** with the sensor dry, 0 to 1023. Default
  **20**.
* **wet**: the **raw reading** with the sensor dipped up to the line on the
  sensor, 0 to 1023. Default **600**.

## Usage notes

Every sensor and every water sample is a little different. To find your
numbers:

1. Show **raw reading** on the screen or in the Data Viewer.
2. Write down the number with the sensor **dry**: that is **dry**.
3. Dip the sensor **up to its line** and write down the number: that is
   **wet**.
4. Put both numbers in this block in **on start**, under the create block.

Calibration changes **water level**, and so also when the sensor counts as wet: that decision compares the level with **count waterSensor as wet above … % level**. Numbers outside 0 to 1023, or a dry number equal to the wet
number, are ignored and the previous calibration is kept.

## Example

A sensor that read 15 dry and 520 in water.

```blocks
let waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
waterSensor.setDryAndWetReadings(15, 520)
basic.forever(function () {
    led.plotBarGraph(waterSensor.level(), 100)
    basic.pause(100)
})
```

## See also

**raw reading**, **water level**, **count waterSensor as wet above …**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
