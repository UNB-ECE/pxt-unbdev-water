# On becomes wet or dry

Run code when the water sensor becomes wet or dry.

```sig
waterSensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {})
```

## Parameters

* **state**: **wet** or **dry**.
* **handler**: the code to run when the sensor changes to that state.

## Usage notes

The first **on becomes** block starts a background check that reads the
sensor every 100 ms. The event fires once per change, whether the background
check or another water sensor block saw the change first. The sensor starts
dry, so a sensor that is already in water fires **wet** once when the program
starts. Each handler runs in its own background fiber. Placing a second
**on becomes** block for the same state replaces the first.

## Example

Water sensor behavior remains pending physical validation against the
identified board. This example describes the implemented API.

```blocks
let waterSensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
waterSensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
    basic.showIcon(IconNames.Umbrella)
})
waterSensor.onWaterState(UNBdevWaterSensor.WaterState.Dry, function () {
    basic.clearScreen()
})
```

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
