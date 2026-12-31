/**
 * What the narrator says between one part of the story and the next. The world is seen from far off while they are told, and each can be skipped.
 * Their names all start with `pas_`, which is how the game knows. They look back at what you did, so most lines carry a condition.
 */
export const PASSAGES = `
== pas_home
@chapter Going Home | A mile of dark road
It’s a mile from the hole in the ground back to Hollowmere, and you walk it with one sleeve pushed up, because your arm is too warm to keep covered.
[if flag.foundHow=covered] You’ve got no coat. It’s spread over a man you never met, at the bottom of a hole, and the wind has already noticed.
[if flag.foundHow=robbed] There’s a dead man’s purse in your pocket. It isn’t heavy, but you keep checking that it’s still there, and you’re not sure what you’re hoping for.
[if flag.foundHow=sat] You sat with a dead man for longer than you meant to, and it’s left you feeling as though you ought to walk quietly.
[if flag.foundHow=refused] You said no to it, quite clearly. It’s still there. You’ve tried rubbing it with grass.
Behind you is the field where you were found. You’ve dug it over every winter since you could lift a spade, looking for iron, and in thirty years you never once hit anything that was looking back.
There are six people talking on your arm. They’re trying to keep their voices down, the way guests do when they think that the children are asleep.
Ahead of you, Hollowmere has its lamps lit two hours early. Nobody in Hollowmere wastes oil. You start to walk faster, and then you hear the horses.
-> end

== pas_night
@chapter What the Lamp Heard | The same night, under the field
This next part happened without you, and nobody saw it, so you’ll have to take it on trust.
Out in the Broken Shields, the wind dropped. A crow that had been asleep on a spear for most of the evening woke up, thought about it, and left.
Then the ground began to give things back. A hand came first, and then a helmet with a hand inside it. They’d been lying there for thirty years, and they got up like people who’ve been called in from the garden.
They didn’t shout. Most of them had nothing left to do it with. They turned round, slowly, until all of them were facing the same way, and they were facing your kitchen.
[if flag.levy=paid] Hollowmere had paid for a quiet winter that very afternoon. It had been very careful to get a receipt.
[if flag.levy=fought] Hollowmere had won a fight that day, and it had gone to bed feeling rather pleased with itself.
[if flag.levy=gave|flag.levy=walked] Hollowmere had already lost five people that day. It had gone to bed early, so as not to have to count again.
[if flag.levy=lied|flag.levy=offered|flag.levy=commanded] Hollowmere had talked its way out of trouble that day, and it had gone to bed hoping that this would become a habit.
The mark you carry had been underground for a long time, and it had been missed. That’s all it was. They hadn’t come for you. They’d come for the thing that used to tell them when to stop.
-> end

== pas_road
@chapter The Road North | Leaving Hollowmere
You’ve never been further from Hollowmere than you can carry a sack of scrap. It turns out that the world goes on for quite some way after that.
Maeve waved until the bend in the road, and then she went inside, and you’re fairly sure that she then went upstairs and waved again from the window. She’d packed you enough bread for a week. The walk takes a day.
[if in.brannoc] Brannoc walks on the outside, next to the ditch. You haven’t asked him to. When a cart comes past he steps up on the bank to let it by, and he apologises to the horse.
[if solo] You’re walking alone, unless you count the six on your arm, and they insist on being counted.
[if flag.levy=commanded] A farmer takes his hat off as you go past. He’s heard something about you, and it’s already wrong, and it isn’t as wrong as you’d like.
[if flag.levy=lied] Twice you pass a Concord rider going the other way, in a hurry, with a piece of paper in his glove. You take an interest in the hedge.
[if flag.levy=gave] You walk for some time in Pell’s footprints. You’d know them anywhere. He drags the left one when he’s frightened.
[if flag.levy=walked|flag.levy=fought] There are hoofprints on the road, and they’re very evenly spaced, like handwriting.
You learn some useful things on the way. Sill knows every tree on this road, and he’s upset about two of them. Kharuun would have built it wider. Oressa wants to know if you’ve got dry socks.
By late afternoon there’s smoke ahead, and then walls, and then the smell. You’ve heard of towns. You’d always assumed that people were exaggerating.
-> end

== pas_ward
@chapter A Town That Sleeps Well | Marrowgate
Marrowgate has four thousand people in it, two wells, one hanging tree and a very good cheese. It’s proud of all of them, in that order.
It’s also the only town in the Greenmarch where nobody has ever turned Hollow in the street. Anybody here will tell you so. They’ll tell you quite quickly, and then they’ll ask where you’re staying.
[if in.sera] Sera takes you through it by the back way. She knows which steps creak and which dogs can be bought, and she says hello to a surprising number of gutters.
[if flag.sera=jailed] As you cross the square, somebody is carrying a bowl of soup down to the lock-up. They’ve spat in it. You could have gone all day without seeing that.
[if flag.sera=chased|flag.sera=greedy] You keep one hand on your purse the whole way across the square. Nobody touches it, and you find that you’re a little disappointed.
There’s a house on the west side with clean windows and a good strong door. The people on that street have all got into the habit of humming as they walk past it. If you stop humming, you can hear why.
The doctor who lives there is a kind man. Everybody agrees about it. He’s never sent anybody a bill, and he’s never lost a night’s sleep, and he has forty-three patients.
You could knock on his front door and ask him about your arm. That’s what you came for. All six of the voices have gone quiet, the way people do when they recognise a building.
-> end

== pas_keep
@chapter The Long Work | From spring until the leaves turn
There’s a part of every legend that people leave out, because it’s mostly walking. This is that part.
Halloran had told you to go and get stronger, as if it was something they sold in the market. So you went and found out where they did sell it. It was sold in ditches, in bandit camps and at the bottom of wells, and it was never cheap.
[if flag.ward=freed] People who’d woken up in their own beds kept leaving things on your doorstep. There was a pie, and then a chair. Then there was a baby’s blanket, with your name spelled wrong on it.
[if flag.ward=burned] Nobody in Marrowgate ever mentioned the fire to you. They’d step off the pavement to let you by, and they’d look at your hands.
[if flag.ward=kept] The doctor sent you his compliments, and a small pot of ointment for the blisters. It worked very well. You wished that it hadn’t.
[if flag.ward=ruled] Once a month there were forty-three beds to pay for, and somebody had to sign for the sheets. Kharuun said that this was what ruling was. He seemed to think that it would cheer you up.
[if flag.ward=told] The town had started leaving its lamps lit at night. You’d told it the truth, and it was still working out where to put it.
[if flag.ward=drew] Seven people who should have been dead asked after your health. You told them that you were fine. You’d stopped being able to taste bread.
You broke things, and you mended them, and you were broken and mended yourself. You learned to sleep in your boots. One morning you knocked a blade aside without thinking about it, and somewhere on your arm Dray said nothing at all, very loudly.
And every night, from a long way to the east, a man under the ground asked the same question. He asked it politely. He’d been asking for thirty years. By the time the leaves turned, you’d begun to feel that it was rude not to answer.
-> end

== pas_act2
@chapter Act Two: Three Roads Out | Winter, and the letters
News doesn’t travel by itself. Somebody has to carry it, and that winter everybody did.
It went east with the salt wagons, up to the edge of the Cinder Reach, where they dry their washing on the volcano. It went north and west until the ink froze. It went up the Stormspine on the back of a monk who’d only gone down for onions.
[if flag.corvane=dead] It said that somebody had killed the Third Hand of the Concord in front of her own men, after she’d put down her spear.
[if in.corvane] It said that the Third Hand of the Concord had taken off her own rank, folded it, and followed somebody home.
[if !in.corvane&!flag.corvane=dead] It said that somebody had met the Third Hand of the Concord with forty soldiers behind her, and that afterwards somebody was still there.
It said that the Keep was open, and that the old knight was at rest. It said that the Mantle was out in the world again, after thirty years. Each time it was told, you got a little taller.
In Ironhold there was a light in a high window, and it didn’t go out all winter. The people in the street underneath said that the High Marshal was reading. They said that he’d send for fresh candles, and maps, and never for anything to eat.
Then, in the same week, three letters came to Marrowgate. One of them was scorched, and one of them was wet. One had been folded into the shape of a bird, and it had flown some of the way.
They all said the same thing, more or less. *He’s coming in the spring, and he’s coming for everybody. You’ve got the thing on your arm. Come and see us first.*
-> end

== pas_kiln
@road cinder
@chapter The Road East | To the Cinder Reach
[if rank.cinder=1] You go east first. It’s the warmest of the three, and there’s still snow on the ground, and you decide not to look at your reasons any more closely than that.
[if rank.cinder=2] You go east next. You’ve been away from it for one road already, and a thing that’s left alone doesn’t stay the size it was.
[if rank.cinder=3] You leave the east until last. By now there are travellers coming the other way with singed eyebrows, and they won’t say what they saw, only that there used to be less of it.
First the grass gives up, and then the trees do. After a day the road is black and warm through your boots, and it makes a noise like biting toast.
The Ashen Kiln held this land against the Concord for eleven years. They had the better steel, the higher ground, and a mountain on their side. Then, one morning thirty years ago, they put down their hammers and stopped. Nobody had beaten them. They sent back the prisoners, with sandwiches.
The Concord has never understood it, and it doesn’t like things that it doesn’t understand. It wrote *victory* in the book, and it’s been taxing the place ever since. Every autumn it takes the strongest of the young ones away, to work the great forges at Ironhold.
That’s made some of the young ones think. They’ve been told all their lives that their grandparents had a fire that could melt an army. They’d like to know who put it out.
[if voice.kharuun] kharuun: I once offered these people a crown. They asked me what it would melt at.
-> kiln_start

== pas_veil
@road frost
@chapter The Road North and West | To Frostveil
[if rank.frost=1] You go north and west first. The letter was wet, and it’s been drying on your windowsill for a week, and it still hasn’t dried. That seemed to be a reason to hurry.
[if rank.frost=2] You go north and west next. The cold has come down to meet you. There’s frost on the inside of your water bottle a full day before there’s any on the ground.
[if rank.frost=3] You leave the north until last, and winter has used the time. The farms along the way are shut up, with their chimneys stopped, and something large has been sitting on one of the roofs.
You can see it from two days off. At first you think it’s a mountain. Then you see that it’s leaning.
Two hundred years ago, the sea got up and came for the town of Veilhold. It was a wave as tall as a cathedral, and it had come a long way. The people went down to the shore to meet it, and they asked it to stop. It did. It’s been stopped ever since, with its top curling over and the light coming green through the middle.
Four hundred and six of them were standing underneath at the time.
The ones who were left built their houses in its shadow, and learned to keep it cold. They call themselves the Tidebound. They don’t take holidays.
Sill hasn’t said anything since you turned on to this road. You ask him if he’s been here before. He says that he’s always meant to come.
-> veil_start

== pas_perch
@road storm
@chapter The Road Up | To the Stormspine
[if rank.storm=1] You go up first. If you’re going to climb a mountain in a thunderstorm, it’s best done before anybody has had time to explain it to you.
[if rank.storm=2] You go up next. There’s been thunder in the north-east for weeks now, and it’s begun to come at the same time every day, like somebody knocking off work.
[if rank.storm=3] You leave the mountain until last, and it’s taken that personally. There isn’t any sky up there now. There’s only weather, and it’s all awake.
The road to the Stormspine doesn’t wind. The people who made it felt that if you wanted to come, you wouldn’t mind the stairs. There are nine thousand of them. Someone has carved an encouraging word on every hundredth step, and by the sixth thousand they’ve stopped being polite.
At the top live the monks who listen to bells. They hang them where the lightning can get at them. Each bell is struck once by the storm, and then once by a monk who has something true to say, and after that it’ll ring on its own whenever somebody lies in the valley. It rings a good deal.
They had a school up here once, where they taught people to hit things with their hands. It fell out with the bells. One side believed that lightning is a gift, and the other side believed that a gift ought to go to whoever hits hardest.
[if voice.dray] dray: I trained up here for a bit. They threw me out. They were very calm about it. It took nine of them.
Ahead of you, something goes across the cloud from left to right. It’s too long to be a bird. It takes its time.
-> perch_start

== pas_first
@chapter One Letter Answered | What the road leaves behind
You’ve answered one letter, and there are two left on the table. The table is in Marrowgate, and you’re three days away from it, eating something out of a tin.
[if done.kiln] There’s still ash in the seams of your boots. You find some in your hair as well, and in the bread, and after a while you stop minding. It’s nice to have something that’s still warm.
[if done.veil] You’re careful with cups of water now. You catch yourself putting them down gently and stepping back, in case you’ve startled them.
[if done.perch] You’ve started to hear it when people lie. It isn’t magic. It’s only that you’ve been somewhere very loud, and now you notice what’s underneath.
You used to think that a clan was something like a wall, with people on top of it. It turns out that it’s much more like a family with a very large pot. Everybody’s cross about who’s stirring it, and nobody will go home until it’s done.
[if lv>=120] You’ve grown. You didn’t feel it happen. You only notice when you pick up something that used to be heavy.
And while you were busy with that one, the other two have been getting worse on their own. It isn’t anybody’s fault. There’s only one of you, that’s all, and the winter doesn’t wait in a queue.
Far to the south, the Concord is mending a road. It’s a wide road, and they’re making a very good job of it, and it’s pointing at everybody.
-> end

== pas_second
@chapter Two Letters Answered | The thaw
Two are done, and there’s one to go. The ice has started coming off the rivers, and every mill in the Greenmarch is grinding day and night. Nobody has told the millers why. They’ve just been paid.
[if done.kiln&done.veil] You’ve been hot and you’ve been cold, and you’re starting to see the trouble. What the Kiln wants to light would melt what the Tidebound are holding, and what the Tidebound could let go would put out every fire in the Reach. Nobody’s mentioned it to the other side. They were both hoping that you’d be the one to do it.
[if done.kiln&done.perch] You’ve seen the fire, and you’ve heard the bells, and you’re starting to see the trouble. Hot air rises. If the Kiln wakes its fire, the Stormspine won’t see another cloud for a hundred years. The monks have worked it out already. They were too polite to say.
[if done.veil&done.perch] You’ve stood under the wave, and you’ve heard the bells, and you’re starting to see the trouble. A sound like that would go through old ice like a hammer through a window. The monks know it, and the Tidebound know it, and each of them asked you not to tell the other that they knew.
[if flag.word_kiln|flag.word_veil|flag.word_perch] There was a stranger in Marrowgate, a long time ago now, who asked you for something small. You did it, and you forgot about it. It hasn’t forgotten about you.
You’d thought that you were collecting friends. What you’ve been collecting is three people who’ll all be right, at the same table, about each other.
Somebody has begun to paint your face on signs along the south road. It’s quite a good likeness. Underneath, there’s a number.
-> end

== pas_third
@chapter Three Letters Answered | Marrowgate, in the first week of spring
Reeve Halloran owns one long table. It’s been used for weddings, and for inquests, and once for a very large eel. In the first week of spring she had it scrubbed, and she put out four chairs, and then she sat down and looked at them for some time.
From the east came a woman with burning hair, who’d walked the whole way because she doesn’t trust anything that can run faster than she can. From the north came a woman in white with frost on her eyelashes. She wouldn’t sit near the fire. From the mountain came an old man, carried in a chair by four young monks. He got out at the gate and walked the last bit, so that nobody would know.
[if flag.ward=burned] They’d all come past the black square on their way in. None of them mentioned it, and all of them had moved their chairs a little.
[if flag.ward=freed] A woman from the town brought in the bread, and when she saw you there she put down the tray and kissed you on the forehead. All three of them saw it.
Not one of these three had ever been in a room together. Their grandparents had been, once. They’d broken the room.
Each of them has something that could stop an army. Each of them knows exactly what it would cost the other two. And each of them has worked out, quite separately and on the way here, that it’s going to have to be you who says it out loud.
Outside, somebody’s child was counting smoke on the northern road. She’d got as far as sixty. She was very pleased with herself.
-> end

== pas_act3
@chapter Act Three: The Weeping Fen | After the Vale road
They’ll sing about the Vale road. They’ve started already, and they’ve got the weather wrong.
[if flag.act2=fire] They sing about the morning the east came up red and stayed that way. The Kiln walked down the hill with the oldest fire in the world behind them, and the siege engines ran like butter. There’s been no thunder on the Stormspine since. Nobody’s made a song about that. Brother Tam still goes out every evening, with a chair.
[if flag.act2=ice] They sing about the morning it snowed in one straight line. The Tidebound opened one finger of the wave, and the whole Vale road went white, with ten thousand boots stuck fast in it. The fires in Kilnrest have been burning low ever since. The bakery’s had to close. Sabela says that it’s fine, and she says it a great deal.
[if flag.act2=bell] They sing about the one note, and how every sword on the Vale road broke at the same moment. It carried all the way to Veilhold. The wave came down that afternoon. It fell slowly, like a curtain, and it was gentle, and there were four hundred and six people in it. Speaker Ysolt walked into the water to bring them home.
[if flag.act2=none] They sing about you, on your own, on the Vale road. You’d told all three of them no, and then you’d gone and stood there. It’s a very good song. You’ve walked out of two different inns to get away from it.
[if flag.act2=all] They sing about the morning that it burned and snowed and rang, all at the same time, and how nothing was lost by it. You’d gone round three clans with your hat in your hand to get that morning. That’s left out of the song. It’s the only part you’d have kept in.
The Concord went home. An army that size takes a long while to turn round, and the man in the high window will have watched it come all the way back.
So there’s some quiet, for once. You’ve slept late. You’ve eaten sitting down. Then a boy turned up on a borrowed horse, with mud to his ears, and a note from Maeve. It was four words long, which is three more than she usually bothers with.
*Bring your muddy boots.*
And from the west, on a wind that ought to be bringing you rain, there’s a smell like old flowers. In the Weeping Fen, the dead have stopped lying down.
@start fen
-> end

== pas_bare
@chapter Only You | The Weeping Fen, without them
It’s quiet.
You keep starting to say things, and then waiting, and then remembering. You hadn’t noticed how much of your thinking was done out loud. There’s nobody to tell you that you’re brave, or that you’re wrong, or that there’s a better view from that ridge.
Everything that you learned is still in your hands. They know how to hold a blade, and they know when to move. You’re as strong as you were yesterday. It’s just that there’s nobody underneath to catch you, and when you reach down for that last bit of fire, there’s only your arm. It’s got a pale patch on it, the shape of a flame, like the mark that a ring leaves.
[if romance] Somebody who loves you has been watching you all morning. They haven’t asked. They’ve only started walking on that side.
[if in.isolde] Isolde keeps looking at your arm, and then writing something down, and then crossing it out.
[if in.brannoc] Brannoc says that you’re whistling. He says that you never used to whistle.
A lot of people have wanted to know if it could be done. The last one who did it sat down in the dark and put his hand on top of the thing, and he stayed there until he died, to make quite sure that it didn’t get up again.
You left yours on a wet stone in a chapel, with the door open. You did think about that. You thought about it for nearly a mile before you started to walk faster.
-> end

== pas_act4
@chapter The Man Who Went for Milk | End of Act Three
Thirty years ago, two young men walked into Stiltmarsh in the rain, and one of them had a baby in his helmet.
You know that part now. You know that one of them went out to find some milk. It took him most of the night. He had to go to four farms, and he was a proud man even then, and he said please at every one of them.
When he got back, the hut was empty. He put the milk where it would stay cold. He sat down in the doorway, so as to be easy to find. He waited for nine days, and Dunla says that he changed the milk every morning.
Nobody came to tell him anything. Nobody was left who knew. So he worked it out for himself, and he got it wrong. He decided that somebody had taken them. He’s spent thirty years building something large enough to make them give his friend back.
[if flag.act3=without] And you aren’t carrying it any more. He’s emptied four provinces to look for a mark that isn’t on your arm. You’re the only one alive who can tell him so, and you’re also the baby.
[if flag.act3=took] And you’ve given it up, and you’ve gone and taken it back again, and you did both with your eyes open. That’s one more thing than his friend ever got the chance to do.
[if flag.act3=kept] And you’re carrying what his friend put down. He’ll see that first. You’ve got to find a way to make him look at the rest of you.
[if flag.kin=father] You’ve decided to call that man your father. There’s nobody left who could tell you that you’re wrong, and only one who might remember the way he laughed.
[if flag.kin=stranger] He wasn’t your father. He was a stranger who was passing by with his hands full, and he stopped. You’ve decided that this is the better story.
[if flag.kin=unsure] You still don’t know what to call that man. You’ve been trying out different words on the road. None of them has fitted yet.
In Ironhold, the light in the high window has gone out. The people in the street came outside to look. Then the gates opened. He hadn’t brought an army. There was just one man, on a horse, and he wasn’t in any hurry.
@start thorne
@save
-> end
`;
