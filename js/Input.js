class Input {
    click(x, y){
        let is_okay = game.player.is_this_okay_for_path(x, y);
        console.log(!is_okay, game.player.path.length < 1, game.map.fetch_distance(x, y, game.player.x, game.player.y) > 1 )
        if (!is_okay 
            || game.player.path.length < 1 && game.map.fetch_distance(x, y, game.player.x, game.player.y) > 1 ){
            return;
        }
        

        if (game.map.at(x, y) == 1 || game.map.at(x, y) == 2){

            return game.player.remove_path(x, y);
            
        }

        if (game.player.moves >= game.player.max_moves){
            return;
        }
        let bonus = game.fetch_bonus(x, y);

        if (bonus != null ){
            game.player.pick_up_bonus(bonus);
        }
        
        game.player.path.push({x : x, y: y});
        let map_value = 1;

        if (game.hit_enemy_path(x, y, 1) != null){
            game.player.hearts_hit ++;
            map_value = 2;
        }
        game.map.is(x, y, map_value);

        game.player.moves ++;
        
    }
}