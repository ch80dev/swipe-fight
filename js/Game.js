class Game{
	bonuses = [];
	enemies = [];
	about_to_spawn = [];
	input = new Input();	
	loop = new Loop();
	map = new GameMap(Config.max_x, Config.max_y);
	
	player = new Player();
	constructor(){		
		setInterval(this.loop.go(), Config.loop_interval_timing);
		this.begin_spawn_enemies();
		this.next();
	}

	are_they_hitting_player(path){
		for (let path_id in  path){
			path_id = Number(path_id);
			let spot = path[path_id];
			if (spot.x == this.player.x && spot.y == this.player.y && path_id == 1){
				this.player.get_hit();
			} else if (spot.x == this.player.x && spot.y == this.player.y && path_id == 0){
				this.player.max_moves -= this.player.move_bonus;
				this.player.move_bonus = 0;
			}
		}
	}

	begin_spawn_enemies(){
		console.log("begin");
		for (let i = 0; i < Config.num_of_enemies_spawn; i ++){
			let space = this.map.fetch_open_space_on_border(this);
			let type = 'mid';
			if (rand_num(1, 2) == 1){
				type = 'core';
			}
			this.about_to_spawn.push({ type: type, x: space.x, y: space.y, path: [], direction: null });
			console.log(space.x, space.y);
			this.map.is(space.x, space.y, 3);
		}
		

	}

	enemies_plan_attack(){
		for (let enemy of this.enemies){			
			this.enemy_plans(enemy);
			this.are_they_hitting_player(enemy.path);
			this.map.draw_plans(enemy.path, enemy.type);
		}
	}

	enemy_plans(enemy){
		enemy.direction = null;
		let direction = this.map.fetch_direction(this.player.x, this.player.y, enemy.x, enemy.y);
		let prioritize_vertical = Math.abs(this.player.y - enemy.y) > Math.abs(this.player.x - enemy.x);
		let horizontal_clear = this.map
			.is_it_clear(enemy.x, enemy.y, {x : direction.x, y: 0}, Config.num_of_enemy_moves, this);
		let vertical_clear = this.map
			.is_it_clear(enemy.x, enemy.y, {x : 0, y: direction.y}, Config.num_of_enemy_moves, this);
		if ((prioritize_vertical && vertical_clear)
			|| (!prioritize_vertical && !horizontal_clear && vertical_clear)){
			enemy.direction = this.fetch_direction({x : 0, y: direction.y});
			enemy.path = this.map.follow_path(enemy.x, enemy.y, {x : 0, y: direction.y}, 
				Config.num_of_enemy_moves);
			return;
			
		} else if ((!prioritize_vertical && horizontal_clear)
			|| (prioritize_vertical && horizontal_clear && !vertical_clear)){
			enemy.direction = this.fetch_direction({x : direction.x, y: 0});
			enemy.path = this.map.follow_path(enemy.x, enemy.y, {x : direction.x, y: 0}, 
				Config.num_of_enemy_moves)
			return;
		} else if (this.map
			.is_it_clear(enemy.x, enemy.y, {x : -direction.x, y: 0}, Config.num_of_enemy_moves, this)){
			enemy.direction = this.fetch_direction({x : -direction.x, y: 0});
			enemy.path = this.map.follow_path(enemy.x, enemy.y, {x : -direction.x, y: 0}, 				
				Config.num_of_enemy_moves)
		} else if (this.map
			.is_it_clear(enemy.x, enemy.y, {x : 0, y: -direction.y}, Config.num_of_enemy_moves, this)){
			enemy.direction = this.fetch_direction({x : 0, y: -direction.y});
			enemy.path = this.map.follow_path(enemy.x, enemy.y, {x : 0, y: -direction.y}, 
				Config.num_of_enemy_moves);	
		}
		
	}

	fetch_bonus(x, y){
		for (let bonus of this.bonuses){
			if (bonus.x == x && bonus.y == y){
				return bonus;
			}
		}
		return null;
	}

	fetch_direction(delta){
		if (delta.x == 1){
			return 'right';
		} else if (delta.x == -1){
			return 'left';
		} 
		if (delta.y == 1){
			return 'down';
		} else if (delta.y == -1){
			return 'up';
		}

	}

	fetch_enemy_at(x, y){
		for (let enemy of this.enemies){
			if (enemy.x != x || enemy.y != y){
				continue;
			}
			return enemy;
		}
		return null;
	}
	fetch_enemy_id_at(x, y){
		for (let id in this.enemies){
			let enemy = this.enemies[id];
			if (enemy.x != x || enemy.y != y){
				continue;
			}
			return Number(id);
		}
		return null;
	}

	generate_bonus(){
		let bonuses = ['move'];
		if (this.player.hearts < this.player.max_hearts){
			bonuses.push("heart");
		}
		this.generating_bonus(bonuses[rand_num(0, bonuses.length - 1)]);
	}

	generating_bonus(type){
		while (1){
			let rand_x = rand_num(0, Config.max_x - 1);
			let rand_y = rand_num(0, Config.max_y - 1);
			if (this.map.at(rand_x, rand_y) == null && !this.is_enemy_at(rand_x, rand_y)
				&& this.map.fetch_distance(rand_x, rand_y, this.player.x, this.player.y) > Config.distance_from_bonus){

				this.bonuses.push({ type: type, x: rand_x, y: rand_y });
				return;
			}
		}
	}
	
	hit_enemy_path(x, y, step){		
		for (let id in this.enemies){
			let enemy = this.enemies[id];
			for (let path_id in enemy.path){
				let spot = enemy.path[path_id];
				if (spot.x == x && spot.y == y && path_id == step){
					return Number(id);
				}
			}
		}
		return null;
	}
	


	is_enemy_at(x, y){
		for (let enemy of this.enemies){
			if (enemy.x != x || enemy.y != y){
				continue;
			}

			return true;
		}
		return false;
	}
	spawn_enemies(){
		for (let enemy of this.about_to_spawn){
			this.enemies.push(enemy);
		}
		this.about_to_spawn = [];

	}
	

	

	next(){
        this.map.clear();

		this.spawn_enemies();		
		this.enemies_plan_attack();
		this.begin_spawn_enemies();
		this.generate_bonus();
	}
	
}
