# On getting wet or drying out

Run code when the water sensor becomes wet or dry.

```sig
UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2).onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {})
```

## Parameters

* **state**: **getting wet** or **drying out**.
* **handler**: the code to run when the sensor changes to that state.

## Usage notes

* Put the **set sensor to UNBdev.board water sensor** block in **on start**.
  This event is set up after **on start** finishes, so the sensor exists by
  then.
* The first **on sensor …** block starts a background check that reads the
  sensor every 100 ms. You do not need a **forever** loop for the event to
  work.
* The event runs **once per change**, not over and over while the sensor
  stays wet.
* The sensor starts **dry**, so a sensor that is already in water runs the
  **getting wet** event once when the program starts.
* Wet and dry use the wet threshold, with a 20-point gap so the events do not
  flicker. See **is sensor wet?**.
* Each handler runs in the background, so a long handler does not stop the
  readings. A second **on sensor …** block for the same state replaces the
  first.

## Example

Beep and show an umbrella when the sensor gets wet; clear the screen when it
dries.

```blocks
let sensor = UNBdevWaterSensor.createWaterSensor(UNBdevWaterSensor.Terminal.P2)
sensor.onWaterState(UNBdevWaterSensor.WaterState.Wet, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
    basic.showIcon(IconNames.Umbrella)
})
sensor.onWaterState(UNBdevWaterSensor.WaterState.Dry, function () {
    basic.clearScreen()
})
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Warning triangle on the event block | Remove the extension from the project and add it again to get the latest version. |
| The event never runs | Check the wiring with **raw reading**, then set the threshold between your dry and wet numbers. |
| The event runs too early or too late | Raise or lower **count sensor as wet above …**. |

## See also

**is sensor wet?**, **count sensor as wet above …**, **raw reading**

```package
unbdev-water=github:UNB-ECE/pxt-unbdev-water
```
