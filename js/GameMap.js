class GameMap {
    grid = [];
    trail_value = [null, 'player', 'player_hit', 'spawning', 'mid', 'core', 'shield'];


    constructor(max_x, max_y){
        this.max_x = max_x;
        this.max_y = max_y;
        for (let x = 0; x < max_x; x ++){
            this.grid[x] = [];
            for (let y = 0; y < max_y; y ++){
                this.grid[x][y] = null;            
            }    
        }
    }

    at (x, y){
        if (!this.is_valid(x, y) || !this.grid[x]){
            return null;
        }
        return this.grid[x][y];
    }

    clear(x, y){
        for (let x = 0; x < this.max_x; x ++){            
            for (let y = 0; y < this.max_y; y ++){
                this.is(x, y, null);
            }
        }
    }

    draw_plans(path, type){
        for(let pos of path){
            this.is(pos.x, pos.y, this.trail_value.indexOf(type));
        }
    }

    fetch_direction(x, y, x2, y2){
        let delta_x = x - x2;
        let delta_y = y - y2;
        if (delta_x > 0){
            delta_x = 1;
        } else if (delta_x < 0){
            delta_x = -1;
        }
        if (delta_y > 0){
            delta_y = 1;
        } else if (delta_y < 0){
            delta_y = -1;
        }
        return {x: delta_x, y: delta_y };
    }

    fetch_distance(from_x, from_y, to_x, to_y){
	    return Math.sqrt(Math.pow(from_x - to_x, 2) + Math.pow(from_y - to_y, 2))
    }
    fetch_closest_space(spaces, x, y){
        //console.log(spaces, x, y);
        let closest = null;
        let closest_distance = null;
        for (let space of spaces){
            let distance = this.fetch_distance(x, y, space.x, space.y);
            if (closest == null ||  distance < closest_distance ){
                closest = space;
                closest_distance = distance;            
            }
        }

        return closest;
    }

    fetch_open_space_on_border(game){
		while(1){
			let left_or_right = rand_num(1, 2) == 1;

			let x = rand_num(1, Config.max_x - 2);
			let top = rand_num(1, 2) == 1;
			let y = Config.max_y - 1;
			if (top){
				y = 0;
			}
			if (left_or_right){
				y = rand_num (1, Config.max_y - 2 );
				let left = rand_num(1, 2) == 1;
				x = Config.max_x - 1;
				if (left){
					x = 0;
				}
			}

			if (!game.is_enemy_at(x, y) && this.at(x, y) == null){
				return { x: x, y: y };
			}
		}
	}

    fetch_orthogonal_spaces(start_x, start_y, game){
        let spaces = [];
        for (let x = start_x - 1; x <= start_x + 1; x ++ ){
            for (let y = start_y - 1; y <= start_y + 1; y ++){
                if (game.is_enemy_at(x, y) || (start_x == x && start_y == y) || !this.is_valid(x, y) 
                    || this.at(x, y) != null || (start_x - x != 0 && start_y - y != 0)){
                    continue;
                }
                spaces.push({ x: x, y: y });
            }
        }
        return spaces;
    }

    follow_path(start_x, start_y, delta, num_of_spaces, game){
        if (delta.x == delta.y){
            return;
        }
        let x = start_x;
        let y = start_y;
        let spaces = [];
        for (let i = 0; i < num_of_spaces; i ++){
            x += delta.x;
            y += delta.y;
            spaces.push( { x: x, y: y});
        }
        return spaces;
    }


    is_it_clear(start_x, start_y, delta, num_of_spaces, game){
        if (delta.x == delta.y){
            return false;
        }
        let x = start_x;
        let y = start_y;
        for (let i = 0; i < num_of_spaces; i ++){
            x += delta.x;
            y += delta.y;
            if (!this.is_valid(x, y) || this.at(x, y) != null || game.is_enemy_at(x, y)){
                return false;
            }
        }
        return true;
    }

    is (x, y, what){
        this.grid[x][y] = what;
    }

    is_valid(x, y){
        return x >= 0 && x < Config.max_x && y >=0 && y < Config.max_y;
    }
}
