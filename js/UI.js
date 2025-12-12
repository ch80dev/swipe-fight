class UI{
	constructor(){

	}

	display_map(){
		let txt = "";
		for (let y = 0; y < Config.max_y; y ++){
			txt += "<div class='row'>"
			for (let x = 0; x < Config.max_x; x ++){
				let bonus = game.fetch_bonus(x, y);
				let cell_class = "";
				let cell_txt = "";
				let enemy = game.fetch_enemy_at(x, y);
				if (game.player.at(x, y) && game.hit_enemy_path(x, y, 1) != null){
					cell_class = ' player_attacked ';
				} else if (game.player.at(x, y) && game.hit_enemy_path(x, y, 0) != null){
					cell_class = ' player_suppressed ';
				} else if (game.player.at(x, y)){
					cell_class = " player ";				
				} else if (game.map.at(x, y) !== null){
					cell_class = ` ${Config.trails[game.map.at(x, y)]} `;
				} else if (game.is_enemy_at(x, y) && enemy != null){
					cell_class = ` ${enemy.type} ${enemy.direction}`;
					cell_txt = this.format_direction(enemy.direction);
				} else if (bonus != null){
					cell_txt = Config.bonus_icons[bonus.type];
				}
				txt += `<div id='cell-${x}-${y}' class='cell ${cell_class}'>${cell_txt}</div>`
			}
			txt += "</div>"
		}
		$("#map").html(txt);
	}
	
	format_direction(direction){
		if (direction == null){
			return "0";
		}
		return `&${direction.substring(0, 1)}arr;`;
	}
	refresh(){
		this.display_map();
		$("#moves").html(game.player.moves);
		$("#max_moves").html(game.player.max_moves);
		$("#bonus_moves").html(`(+${game.player.move_bonus})`);
		let heart_txt = "";


		for (let i = 0; i < game.player.max_hearts; i ++){
			let heart_class = 'full_heart';
			if (i >  game.player.hearts - 1){
				heart_class = 'empty_heart';
			} else if (game.player.hearts - game.player.hearts_hit <= i){
				heart_class = 'threat_heart';
			}	
			heart_txt += `<span class='${heart_class}'>&#10084;</span>`;
		}
		for (let i = 0; i < game.player.hearts_bonus; i ++){
			heart_txt += `<span class='bonus_heart'>&#10084;</span>`;
		}
		$("#hearts").html(heart_txt);
		$("#go").prop('disabled', false);
		if (game.player.moves < 1){
			$("#go").prop('disabled', true);
		}
		for (let enemy of game.enemies){
			if (enemy.type == 'mid'){
				$(`#cell-${enemy.path[0].x}-${enemy.path[0].y}`).addClass('kill_spot');
			}
		}
	}
}
