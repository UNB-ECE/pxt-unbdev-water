# Samples per reading

Set how many analog samples each water sensor reading averages.

```sig
waterSensor.setSamples(5)
```

## Parameters

* **count**: 1 to 20 samples. Default 5. Values outside that range are
  limited to it.

## Usage notes

Most programs do not need this block, so it is marked advanced. More samples
give a steadier reading but take longer: samples are 5 ms apart, so 20 samples
take about 100 ms.

## Example

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
waterSensor.setSamples(10)
basic.forever(function () {
    serial.writeValue("water", waterSensor.reading())
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
