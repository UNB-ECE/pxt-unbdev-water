# Raw reading

Read the raw value from the water sensor.

```sig
UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2).reading()
```

## Returns

* A whole number from **0** (dry) to **1023**: the average of several analog
  samples. On 3.3V, a sensor dipped up to its line usually reads a few
  hundred.

## Usage notes

Use this block to find your sensor's own numbers for **set dry and wet readings** and
**count sensor as wet above …**:

1. Send the reading to the Data Viewer or show it on the screen.
2. Write down the number with the sensor **dry**.
3. Write down the number with the sensor dipped **up to its line**.

Each reading averages 5 samples, 5 ms apart (change this with **set sensor smoothing to … readings**). Every reading also updates the wet/dry state, so it
can fire the **on sensor getting wet / drying out** events.

| You see | It means |
|---|---|
| About **0** in water | **S** is not on the chosen terminal, or **+** is not on **3.3V**. |
| A high number when dry | The sensor is still wet or dirty. Dry and wipe it. |

## Example

Send the reading to the Data Viewer. Click **Show data** under the simulator,
or on the device after downloading, to see the graph.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
basic.forever(function () {
    serial.writeValue("water", sensor.reading())
    basic.pause(100)
})
```

## See also

**water level**, **set dry and wet readings**, **count sensor as wet above …**, **set sensor smoothing to … readings**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
