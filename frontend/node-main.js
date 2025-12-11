if (typeof nw !== 'undefined') {
    nw.Window.open('./index.html', { show: false }, function (win) {
        win.setTransparent(false);
        win.setAlwaysOnTop(true);
        win.setResizable(false);
        win.setMinimumSize(500, 500);
        win.setMaximumSize(500, 500);
        win.removeAllListeners('minimize');
        win.focus();
        win.show();
    });
}