# Samples per reading

Set how many analog samples each water sensor reading averages.

```sig
UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2).setSamples(5)
```

## Parameters

* **count**: 1 to 20 samples. Default **5**. Values outside that range are
  limited to it.

## Usage notes

This block is in the **more** section because most programs do not need it.
More samples give a steadier reading but take longer: samples are 5 ms apart,
so 20 samples take about 100 ms. Try it if the reading jumps around.

## Example

Average 10 samples for a steadier graph.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.setSamples(10)
basic.forever(function () {
    serial.writeValue("water", sensor.reading())
    basic.pause(100)
})
```

## See also

**water reading**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
