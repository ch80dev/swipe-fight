
$(document).on('click', '.cell', function(e) {
    let x = Number(e.target.id.split('-')[1]);
	let y = Number(e.target.id.split('-')[2]);
    game.input.click(x, y);
	ui.refresh();
});


$(document).on('click', '#go', function(e) {

    game.player.go();
});

$(document).on('click', 'button', function(e) {
	ui.refresh();
});
