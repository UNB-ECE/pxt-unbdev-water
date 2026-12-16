// Compile-time and pure tests for the water sensor extension. Reading the
// sensor requires the physical module, so only the pin routing, level
// conversion, and wet/dry decision are covered here. `pxt test` compiles
// this file but does not execute it; `node scripts/run-asserts.cjs` runs the
// assertions (CI does both).

control.assert(UNBdevWater.pinFor(UNBdevWater.Terminal.P0) == AnalogPin.P0,
    "Water P0 route")
control.assert(UNBdevWater.pinFor(UNBdevWater.Terminal.P1) == AnalogPin.P1,
    "Water P1 route")
control.assert(UNBdevWater.pinFor(UNBdevWater.Terminal.P2) == AnalogPin.P2,
    "Water P2 route")

// Level: 0 % at the dry reading, 100 % at the wet reading, clamped outside.
const DRY = UNBdevWater.DEFAULT_DRY_READING
const WET = UNBdevWater.DEFAULT_WET_READING
control.assert(UNBdevWater.levelFromReading(DRY, DRY, WET) == 0, "Water level dry")
control.assert(UNBdevWater.levelFromReading(WET, DRY, WET) == 100, "Water level wet")
control.assert(UNBdevWater.levelFromReading(310, DRY, WET) == 50, "Water level half")
control.assert(UNBdevWater.levelFromReading(0, DRY, WET) == 0, "Water level below dry")
control.assert(UNBdevWater.levelFromReading(1023, DRY, WET) == 100, "Water level above wet")
// A sensor whose reading falls with water still maps dry to 0 % and wet to 100 %.
control.assert(UNBdevWater.levelFromReading(800, 800, 200) == 0, "Water inverted dry")
control.assert(UNBdevWater.levelFromReading(200, 800, 200) == 100, "Water inverted wet")
// Equal calibration readings must not divide by zero.
control.assert(UNBdevWater.levelFromReading(100, 300, 300) == 0, "Water equal calibration low")
control.assert(UNBdevWater.levelFromReading(300, 300, 300) == 100, "Water equal calibration high")

// Wet/dry (by water level %): wet above the threshold, dry only below threshold - HYSTERESIS.
const T = UNBdevWater.DEFAULT_WET_THRESHOLD
const H = UNBdevWater.HYSTERESIS
control.assert(!UNBdevWater.nextWetState(false, T, T), "Water at threshold stays dry")
control.assert(UNBdevWater.nextWetState(false, T + 1, T), "Water above threshold is wet")
control.assert(UNBdevWater.nextWetState(true, T - 1, T), "Water inside band stays wet")
control.assert(UNBdevWater.nextWetState(true, T - H, T), "Water at band edge stays wet")
control.assert(!UNBdevWater.nextWetState(true, T - H - 1, T), "Water below band is dry")

// Level rounds to the nearest whole percent.
control.assert(UNBdevWater.levelFromReading(165, DRY, WET) == 25, "Water level quarter")
control.assert(UNBdevWater.levelFromReading(23, DRY, WET) == 1, "Water level rounds up")
control.assert(UNBdevWater.levelFromReading(22, DRY, WET) == 0, "Water level rounds down")

// A threshold below the hysteresis band must still let a wet sensor dry out.
control.assert(UNBdevWater.nextWetState(false, 1, 0), "Water threshold 0 wet")
control.assert(!UNBdevWater.nextWetState(true, 0, 0), "Water threshold 0 dries at 0")
control.assert(UNBdevWater.nextWetState(true, 1, 3), "Water threshold 3 stays wet")
control.assert(!UNBdevWater.nextWetState(true, 0, 3), "Water threshold 3 dries at 0")
// A threshold of 100 % can never be exceeded, so the sensor never reads wet.
control.assert(!UNBdevWater.nextWetState(false, 100, 100), "Water threshold 100 never wet")

// A noisy level around the threshold changes state only twice: wet once at
// 55 %, dry once at 44 %. Without the band it would change six times.
const noisy = [48, 55, 49, 51, 45, 52, 46, 44, 48, 49]
let wet = false
let changes = 0
for (const r of noisy) {
    const next = UNBdevWater.nextWetState(wet, r, T)
    if (next != wet) changes++
    wet = next
}
control.assert(changes == 2, "Water noisy signal changes twice")
control.assert(!wet, "Water noisy signal ends dry")

// Compile the public API without performing hardware I/O.
if (false) {
    const waterSensor = UNBdevWater.createWaterSensor(UNBdevWater.Terminal.P2)
    waterSensor.setDryAndWetReadings(20, 600)
    waterSensor.setThreshold(50)
    waterSensor.setSmoothing(5)
    waterSensor.onWaterState(UNBdevWater.WaterState.Wet, function () {
        music.playTone(Note.C5, music.beat(BeatFraction.Eighth))
    })
    waterSensor.onWaterState(UNBdevWater.WaterState.Dry, function () {
        basic.clearScreen()
    })
    const raw = waterSensor.reading()
    const level = waterSensor.level()
    if (waterSensor.isWet()) basic.showIcon(IconNames.Umbrella)
    basic.showNumber(raw + level)
}
