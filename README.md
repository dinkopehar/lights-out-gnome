<p align="center"><img src=".github/assets/icon.svg" width="112" height="112" alt=""></p>

<h1 align="center">Lights Out</h1>

<p align="center">
  Light by day, dark by night, one click away in your GNOME top bar.<br>
  Set your hours once, or pick a style yourself <em>whenever you like</em>.
</p>

<p align="center">
  <a href="#install"><img src=".github/assets/badge-gnome.svg" alt="GNOME Shell 45 to 51"></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#modes">Modes</a> ·
  <a href="#set-your-hours">Set your hours</a> ·
  <a href="#uninstall">Uninstall</a>
</p>

<p align="center">
  <img src=".github/assets/light.png" width="49%" alt="Light picked in the top bar menu, with the Files app and wallpaper in the light style">
  <img src=".github/assets/dark.png" width="49%" alt="Dark picked in the top bar menu, with the Files app and wallpaper in the dark style">
</p>

## Features

- **One click.** Light, Dark and Automatic sit in a top bar menu.
- **Your hours.** Automatic turns the lights out when you say so, 20:00 to 06:00 by default.
- **Respects your choice.** Change the style in quick settings and Automatic leaves it alone until the next switch.
- **Remembers.** Your pick survives locking, logging out and restarting.
- **Nothing extra.** No dependencies, no location and no network requests.

## Install

```sh
git clone https://github.com/dinkopehar/lights-out-gnome
cd lights-out-gnome
mkdir -p ~/.local/share/gnome-shell/extensions
ln -s "$PWD/lights-out@pehar.dev" ~/.local/share/gnome-shell/extensions/
```

Log out and back in, so GNOME finds it, then turn it on:

```sh
gnome-extensions enable lights-out@pehar.dev
```

Keep the cloned folder: the extension runs from it.

## Modes

| Pick | What happens |
| --- | --- |
| **Light** | Always light |
| **Dark** | Always dark |
| **Automatic** | Dark during your night hours, light the rest of the day |

If you change the style in quick settings while on Light or Dark, the menu follows.

## Set your hours

Lights Out uses the hours of GNOME's Night Light, which itself can stay off.

1. Open **Settings > Displays > Night Light** and turn Night Light on.
2. Set **Schedule** to **Manual Schedule** and choose the times.
3. Turn Night Light off again if you don't want warmer colors.

Or from a terminal, for dark from 21:30 to 07:00:

```sh
gsettings set org.gnome.settings-daemon.plugins.color night-light-schedule-from 21.5
gsettings set org.gnome.settings-daemon.plugins.color night-light-schedule-to 7.0
```

With **Sunset to Sunrise** selected, Lights Out still uses the manual times.

## Uninstall

```sh
gnome-extensions disable lights-out@pehar.dev
unlink ~/.local/share/gnome-shell/extensions/lights-out@pehar.dev
rm -r ~/.local/state/lights-out@pehar.dev
```

## License

[GPL-2.0](LICENSE)
