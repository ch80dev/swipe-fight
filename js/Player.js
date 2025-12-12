class Player{
    hearts = null;
    hearts_bonus = 0;
    hearts_hit = 0;
    max_hearts = null;
    max_moves = null;
    move_bonus = 0;
	moves = 0;
	path = []; 
    picked_up_bonuses = [];
    constructor(){
        this.hearts = Config.default_hearts;
        this.max_hearts = Config.default_hearts;
        this.max_moves = Config.default_num_of_moves;
        this.x = Config.start_x;
        this.y = Config.start_y;    
    }    

    get_hit(){        
        this.hearts_hit ++;
    }

    go(){
        let killed = [];
        let killed_spots = [];
        for (let spot of this.path){            
            let who_is_hit = game.hit_enemy_path(spot.x, spot.y, 0);
            let enemy_hit = game.fetch_enemy_id_at(spot.x, spot.y);
            if (who_is_hit == null && enemy_hit == null){
                continue;
            }
            if (who_is_hit != null && !killed.includes(who_is_hit)) {
                killed.push(who_is_hit);                
            } else if (enemy_hit != null 
                && !killed.includes(enemy_hit)){ //no error checking - what if id is wrong, what if enemy is not there
                killed.push(enemy_hit);
            } 
            console.log(who_is_hit, enemy_hit, killed.length);
        }
        killed.sort((a, b) => b - a);
        for (let killing of killed){
            killed_spots.push(...game.enemies[killing].path.slice(1));
            game.enemies.splice(killing, 1);
        }
        this.move_bonus = killed.length;
        console.log(killed.length);
        for (let bonus of this.picked_up_bonuses ){
            if (bonus.type == 'move'){
                this.move_bonus ++;
            } else if (bonus.type == 'heart'){
                this.hearts_bonus ++;
            }
            this.remove_bonus(bonus, false);            
        }
        this.picked_up_bonuses = [];
        
        this.max_moves = Config.default_num_of_moves + this.move_bonus;
        for (let spot of this.path){
            for (let killed_spot of killed_spots){
                if ((spot.x == killed_spot.x && spot.y == killed_spot.y) 
                    || (this.x == killed_spot.x && this.y == killed_spot.y)){
                    this.hearts_hit --;
                }
            }
        }
        if (this.hearts_hit < 0){
            console.log("HIT ERROR");
            this.hearts_hit = 0;
        }
        if (this.path.length > 0){
            this.x = this.path[this.path.length - 1].x;
            this.y = this.path[this.path.length - 1].y;
        }
        
        this.path = [];        

        for (let enemy of game.enemies){
            if (enemy.path.length == 0){
                continue;
            }
            enemy.x = enemy.path[enemy.path.length - 1].x;
            enemy.y = enemy.path[enemy.path.length - 1].y;
            enemy.path = [];
        }
        this.moves = 0;
        this.take_damage();
        game.next();

    }

    at(x, y){
        return this.x == x && this.y == y;
    }

    fetch_last_of_path(){
        if (this.path.length == 0){
            return {x: this.x, y: this.y };
        }
        return this.path[this.path.length - 1];
    }

    hit_enemy(enemy){
        let last = this.fetch_last_of_path();
        if (enemy.type == 'mid' || (enemy.type == 'core' && (last.x == enemy.path[0].x && last.y == enemy.path[1].y) || enemy.direction == null)){
            console.log('f');
            return false;
        }
        console.log('t');
        return true;
    }

    is_this_okay_for_path(x, y){
        let enemy =  game.fetch_enemy_at(x, y);
        
        if (enemy != null){
            return this.hit_enemy(enemy);
        } 
        
        let last  = {x: this.x, y: this.y };
        if (this.path.length > 0){
            last = this.path[this.path.length - 1];             
        }
        let delta = { x: last.x - x, y: last.y - y}
        let is_orthogonal = !(delta.x != 0 && delta.y != 0);
        console.log( !is_orthogonal, game.map.fetch_distance(x, y, last.x, last.y) > 1);
        if ((x == this.x && y == this.y) || !is_orthogonal 
            || game.map.fetch_distance(x, y, last.x, last.y) > 1){
            return false;
        }
        return true;
            
    }

    pick_up_bonus(bonus){
        this.picked_up_bonuses.push(bonus);
    }

    remove_bonus(target, picked_up){
        let bonuses = game.bonuses;
        if (picked_up){
            bonuses = this.picked_up_bonuses;
        }
        for (let id = bonuses.length - 1; id >= 0; id --){
            let bonus = bonuses[id];
            if (bonus.x == target.x && bonus.y == target.y){
                bonuses.splice(id, 1);
                return;
            }

        }

    }

    remove_path(x, y){
        let bonus = game.fetch_bonus(x, y);
        let last = this.path[this.path.length - 1];
        console.log(x, y, last.x, last.y);
        if (last.x != x && last.y != y ){
            return false;
        }
        if (bonus != null){
            this.remove_bonus(bonus, true);
        }
        this.moves --;
        this.path.pop();
        if (game.map.at(x, y) == 2){
            this.hearts_hit --;
        }
        game.map.is(x, y, null);
        for (let enemy of game.enemies){
            game.map.draw_plans(enemy.path, enemy.type);
        }
    }

    take_damage(mitigated){
        let dmg = this.hearts_hit;        
        if (dmg < 1){
            return;
        }
        this.hearts_hit = 0;
        let dmg_to_bonus = 0;
        
        if(dmg > 0 && this.hearts_bonus > 0){
            dmg_to_bonus = dmg - this.hearts_bonus;
            this.hearts_bonus -= dmg;
        }    
        
        if (this.hearts_bonus < 0){
            dmg = Math.abs(this.hearts_bonus);
            this.hearts_bonus = 0;
        }
        if (dmg_to_bonus > 0 ){
            dmg = dmg_to_bonus;
        }
        if (dmg <= 0){
            return;
        }
        
        this.hearts -= dmg;            
        
        if (this.hearts < 1){
        
            window.alert("LOST");
        }
    }

}