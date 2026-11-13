import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { AppModule } from './app.module';
import {
  ExperienceLevel,
  FishingType,
  User,
  UserDocument,
  UserRole,
} from './users/schemas/user.schema';
import { Post, PostDocument } from './posts/schemas/post.schema';
import { Like, LikeDocument } from './like/schemas/like.schema';
import { Comment, CommentDocument } from './comments/schemas/comment.schema';
import {
  CommentLike,
  CommentLikeDocument,
} from './comments/schemas/comment-like.schema';
import { Bookmark } from './bookmarks/schemas/bookmark.schema';
import { Follow, FollowDocument } from './follows/schemas/follow.schema';
import { Tag, TagDocument } from './tags/schemas/tags.schema';
import { RedisService } from './redis/redis.service';
import { getPostCommentsCacheKey } from './comments/utils/cache-key.utils';

const SEED_USERNAMES = [
  'admin_fisher',
  'taras_pike',
  'andriy_carp',
  'olena_trout',
  'maksym_novice',
];

const SEED_PASSWORD = 'Password123';

function minutesAgo(minutes: number): Date {
  return new Date(Date.now() - minutes * 60 * 1000);
}

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function daysAgo(days: number): Date {
  return hoursAgo(days * 24);
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
    const postModel = app.get<Model<PostDocument>>(getModelToken(Post.name));
    const likeModel = app.get<Model<LikeDocument>>(getModelToken(Like.name));
    const commentModel = app.get<Model<CommentDocument>>(
      getModelToken(Comment.name),
    );
    const commentLikeModel = app.get<Model<CommentLikeDocument>>(
      getModelToken(CommentLike.name),
    );
    const bookmarkModel = app.get<Model<Bookmark>>(
      getModelToken(Bookmark.name),
    );
    const followModel = app.get<Model<FollowDocument>>(
      getModelToken(Follow.name),
    );
    const tagModel = app.get<Model<TagDocument>>(getModelToken(Tag.name));
    const redisService = app.get(RedisService);

    const existingSeedUsers = await userModel
      .find({ username: { $in: SEED_USERNAMES } })
      .select('_id')
      .lean()
      .exec();

    if (existingSeedUsers.length > 0) {
      const seedUserIds = existingSeedUsers.map((u) => u._id);
      const seedPosts = await postModel
        .find({ author: { $in: seedUserIds } })
        .select('_id tags')
        .lean()
        .exec();
      const seedPostIds = seedPosts.map((p) => p._id);

      const removedTagCounts = new Map<string, number>();
      for (const post of seedPosts) {
        for (const tag of new Set(post.tags ?? [])) {
          removedTagCounts.set(tag, (removedTagCounts.get(tag) ?? 0) + 1);
        }
      }

      const seedComments = await commentModel
        .find({
          $or: [
            { post: { $in: seedPostIds } },
            { author: { $in: seedUserIds } },
          ],
        })
        .select('_id')
        .lean()
        .exec();
      const seedCommentIds = seedComments.map((c) => c._id);

      await Promise.all([
        commentLikeModel
          .deleteMany({
            $or: [
              { userId: { $in: seedUserIds } },
              { commentId: { $in: seedCommentIds } },
            ],
          })
          .exec(),
        commentModel
          .deleteMany({
            $or: [
              { _id: { $in: seedCommentIds } },
              { post: { $in: seedPostIds } },
            ],
          })
          .exec(),
        likeModel
          .deleteMany({
            $or: [
              { userId: { $in: seedUserIds } },
              { postId: { $in: seedPostIds } },
            ],
          })
          .exec(),
        bookmarkModel
          .deleteMany({
            $or: [
              { userId: { $in: seedUserIds } },
              { postId: { $in: seedPostIds } },
            ],
          })
          .exec(),
        followModel
          .deleteMany({
            $or: [
              { follower: { $in: seedUserIds } },
              { following: { $in: seedUserIds } },
            ],
          })
          .exec(),
        ...seedPostIds.map((id) =>
          redisService.del(getPostCommentsCacheKey(id.toString())),
        ),
      ]);

      await postModel.deleteMany({ author: { $in: seedUserIds } }).exec();
      await userModel.deleteMany({ _id: { $in: seedUserIds } }).exec();

      if (removedTagCounts.size > 0) {
        await tagModel.bulkWrite(
          Array.from(removedTagCounts.entries()).map(([name, count]) => ({
            updateOne: {
              filter: { name },
              update: { $inc: { postsCount: -count } },
            },
          })),
        );
        await tagModel.deleteMany({ postsCount: { $lte: 0 } }).exec();
      }
    }

    if (process.argv.includes('--clean')) {
      console.log('Seed data cleaned successfully.');
      return;
    }

    const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);

    const usersToCreate = [
      {
        username: 'admin_fisher',
        email: 'admin@smartfish.test',
        passwordHash,
        displayName: 'Олександр Адмін',
        bio: 'Адміністратор платформи SmartFish та завзятий спінінгіст.',
        avatarUrl:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
        experienceLevel: ExperienceLevel.EXPERT,
        favoriteFishingType: FishingType.FRESHWATER,
        role: UserRole.ADMIN,
      },
      {
        username: 'taras_pike',
        email: 'taras@smartfish.test',
        passwordHash,
        displayName: 'Тарас Щукарь',
        bio: 'Полюю на трофейну щуку та судака на Дніпрі вже понад 10 років.',
        avatarUrl:
          'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200',
        experienceLevel: ExperienceLevel.ADVANCED,
        favoriteFishingType: FishingType.FRESHWATER,
        role: UserRole.USER,
      },
      {
        username: 'andriy_carp',
        email: 'andriy@smartfish.test',
        passwordHash,
        displayName: 'Андрій Карпфішер',
        bio: 'Карпфішинг за принципом «впіймав — відпусти». Люблю багатоденні сесії.',
        avatarUrl:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
        experienceLevel: ExperienceLevel.EXPERT,
        favoriteFishingType: FishingType.SHORE,
        role: UserRole.USER,
      },
      {
        username: 'olena_trout',
        email: 'olena@smartfish.test',
        passwordHash,
        displayName: 'Олена Карпатська',
        bio: 'Ультралайт та нахлист у гірських річках Карпат.',
        avatarUrl:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
        experienceLevel: ExperienceLevel.INTERMEDIATE,
        favoriteFishingType: FishingType.FLY_FISHING,
        role: UserRole.USER,
      },
      {
        username: 'maksym_novice',
        email: 'maksym@smartfish.test',
        passwordHash,
        displayName: 'Максим Рибалка',
        bio: 'Початківець у фідерній та поплавковій ловлі. Вчуся новому!',
        avatarUrl:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
        experienceLevel: ExperienceLevel.BEGINNER,
        favoriteFishingType: FishingType.SHORE,
        role: UserRole.USER,
      },
    ];

    const createdUsers = await userModel.insertMany(usersToCreate);
    const [admin, taras, andriy, olena, maksym] = createdUsers;

    const samplePosts = [
      // 1. Fresh viral post (1 hour ago, high likes/comments, text + multiple images, visible location, catchDetails)
      {
        author: taras._id,
        text: 'Ранковий вихід на воду подарував справжній осінній трофей! Взяла з глибини 6 метрів на великий силікон.',
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
          'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=800',
        ],
        location: {
          name: 'Київське водосховище',
          lat: 50.7542,
          lng: 30.5128,
          isHidden: false,
        },
        catchDetails: {
          species: 'щука',
          weight: 7.4,
          length: 96,
          method: 'спінінг',
          bait: 'силікон Keitech Easy Shiner 5"',
        },
        tags: ['спінінг', 'щука', 'трофей', 'джиг'],
        likesCount: 48,
        commentsCount: 19,
        createdAt: hoursAgo(1),
        updatedAt: hoursAgo(1),
      },
      // 2. Fresh post (2 hours ago, only images, no text, hidden location)
      {
        author: andriy._id,
        text: '',
        images: [
          'https://images.unsplash.com/photo-1504472478235-9bc48ba4d60f?w=800',
          'https://images.unsplash.com/photo-1529230117010-b6c436154f25?w=800',
          'https://images.unsplash.com/photo-1498654200943-1088dd4438ae?w=800',
        ],
        location: {
          name: 'Дике лісове озеро, Житомирщина',
          lat: 50.2547,
          lng: 28.6587,
          isHidden: true,
        },
        catchDetails: {
          species: 'короп',
          weight: 14.2,
          length: 84,
          method: 'карпфішинг',
          bait: 'бойл слива 20мм',
        },
        tags: ['короп', 'карпфішинг', 'трофей'],
        likesCount: 35,
        commentsCount: 12,
        createdAt: hoursAgo(2),
        updatedAt: hoursAgo(2),
      },
      // 3. Text only post (3 hours ago, discussion/advice, no catchDetails, no location)
      {
        author: maksym._id,
        text: 'Друзі, порадьте бюджетний фідер для річки з помірною течією (тест до 100-120 г). Планую рибалити на Десні та Дніпрі.',
        images: [],
        tags: ['фідер', 'порада', 'спорядження', 'десна'],
        likesCount: 8,
        commentsCount: 20,
        createdAt: hoursAgo(3),
        updatedAt: hoursAgo(3),
      },
      // 4. Trout post (4 hours ago, text + 1 image, hidden location)
      {
        author: olena._id,
        text: 'Кришталево чиста вода і неймовірний опір струмкової форелі. Звісно ж, одразу відпущена у рідну стихію!',
        images: [
          'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800',
        ],
        location: {
          name: 'Річка Прут, Карпати',
          lat: 48.4512,
          lng: 24.5561,
          isHidden: true,
        },
        catchDetails: {
          species: 'форель',
          weight: 0.85,
          length: 39,
          method: 'ультралайт',
          bait: 'коливалка 2.5г',
        },
        tags: ['форель', 'карпати', 'ультралайт', 'спінінг'],
        likesCount: 42,
        commentsCount: 14,
        createdAt: hoursAgo(4),
        updatedAt: hoursAgo(4),
      },
      // 5. Zander post (6 hours ago, text + 2 images, visible location)
      {
        author: admin._id,
        text: 'Вечірній вихід судака на русловій бровці. Чіткий удар у руку на паузі!',
        images: [
          'https://images.unsplash.com/photo-1542332213-31f87348057f?w=800',
          'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800',
        ],
        location: {
          name: 'Дніпро, Ржищів',
          lat: 49.9681,
          lng: 31.0439,
          isHidden: false,
        },
        catchDetails: {
          species: 'судак',
          weight: 3.1,
          length: 64,
          method: 'джиг',
          bait: 'мандула чорно-жовта',
        },
        tags: ['судак', 'джиг', 'дніпро', 'спінінг'],
        likesCount: 29,
        commentsCount: 9,
        createdAt: hoursAgo(6),
        updatedAt: hoursAgo(6),
      },
      // 6. Landscape only image post (8 hours ago, no text, no catchDetails)
      {
        author: olena._id,
        text: '',
        images: [
          'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
        ],
        location: {
          name: 'Озеро Синевир',
          lat: 48.6167,
          lng: 23.6837,
          isHidden: false,
        },
        tags: ['природа', 'синевир', 'карпати', 'ранок'],
        likesCount: 31,
        commentsCount: 5,
        createdAt: hoursAgo(8),
        updatedAt: hoursAgo(8),
      },
      // 7. Perch post (12 hours ago, text + image, visible location)
      {
        author: taras._id,
        text: 'Окуневий котел біля очерету! За годину вдалося зловити понад десяток смугастих розбійників.',
        images: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
        ],
        location: {
          name: 'Канівське водосховище',
          lat: 50.1055,
          lng: 30.8812,
          isHidden: false,
        },
        catchDetails: {
          species: 'окунь',
          weight: 0.65,
          length: 32,
          method: 'мікроджиг',
          bait: 'слаг 2"',
        },
        tags: ['окунь', 'мікроджиг', 'спінінг'],
        likesCount: 18,
        commentsCount: 6,
        createdAt: hoursAgo(12),
        updatedAt: hoursAgo(12),
      },
      // 8. Catfish post (18 hours ago, high likes, hidden location)
      {
        author: andriy._id,
        text: 'Нічна боротьба тривала майже 40 хвилин! Вудилище відпрацювало на всі сто відсотків.',
        images: [
          'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800',
          'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800',
        ],
        location: {
          name: 'Південний Буг, яма за перекатом',
          lat: 48.0321,
          lng: 30.9812,
          isHidden: true,
        },
        catchDetails: {
          species: 'сом',
          weight: 21.5,
          length: 148,
          method: 'донка з квоком',
          bait: 'пучок виповзків',
        },
        tags: ['сом', 'трофей', 'південнийбуг', 'нічнарибалка'],
        likesCount: 50,
        commentsCount: 18,
        createdAt: hoursAgo(18),
        updatedAt: hoursAgo(18),
      },
      // 9. 1 day ago (text only, zero likes/comments to test 0 score)
      {
        author: maksym._id,
        text: 'Сьогодні цілий день просидів на березі під дощем — жодного клювання. Але свіже повітря того варте!',
        images: [],
        location: {
          name: 'Озеро Тельбін, Київ',
          lat: 50.4265,
          lng: 30.6143,
          isHidden: false,
        },
        tags: ['звіт', 'дощ', 'київ'],
        likesCount: 0,
        commentsCount: 0,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      // 10. 1.5 days ago (text + 4 images, chub on Southern Bug)
      {
        author: olena._id,
        text: 'Полювання на головня на перекатах Південного Бугу. Кренки працювали безвідмовно!',
        images: [
          'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800',
          'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800',
          'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800',
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800',
        ],
        location: {
          name: 'Південний Буг, Мигія',
          lat: 48.0333,
          lng: 30.95,
          isHidden: false,
        },
        catchDetails: {
          species: 'головень',
          weight: 1.2,
          length: 43,
          method: 'ультралайт',
          bait: 'воблер Jackall Chubby 38',
        },
        tags: ['головень', 'південнийбуг', 'ультралайт', 'воблер'],
        likesCount: 26,
        commentsCount: 8,
        createdAt: hoursAgo(36),
        updatedAt: hoursAgo(36),
      },
      // 11. 2 days ago (feeder bream, visible location)
      {
        author: maksym._id,
        text: 'Мій перший заліковий лящ на фідер! Дякую всім за поради щодо прикормки та довжини повідця.',
        images: [
          'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=800',
        ],
        location: {
          name: 'Десна, Пухівка',
          lat: 50.6061,
          lng: 30.7139,
          isHidden: false,
        },
        catchDetails: {
          species: 'лящ',
          weight: 1.85,
          length: 47,
          method: 'фідер',
          bait: 'опариш + мотиль',
        },
        tags: ['лящ', 'фідер', 'десна'],
        likesCount: 33,
        commentsCount: 15,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
      },
      // 12. 2.5 days ago (only images, 5 images max limit test)
      {
        author: admin._id,
        text: '',
        images: [
          'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800',
          'https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=800',
          'https://images.unsplash.com/photo-1505144808419-1957a94ca61e?w=800',
          'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800',
          'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=800',
        ],
        location: {
          name: 'Дністровське водосховище, Бакота',
          lat: 48.5861,
          lng: 26.9986,
          isHidden: false,
        },
        tags: ['бакота', 'дністер', 'краєвид', 'відпочинок'],
        likesCount: 40,
        commentsCount: 7,
        createdAt: hoursAgo(60),
        updatedAt: hoursAgo(60),
      },
      // 13. 3 days ago (hidden spot pike)
      {
        author: taras._id,
        text: 'Твічинг по мілководдю вздовж латаття. Вихід щуки був просто видовищним — зі свічкою!',
        images: [
          'https://images.unsplash.com/photo-1504472478235-9bc48ba4d60f?w=800',
        ],
        location: {
          name: 'Затока Дніпра, секретна протока',
          lat: 50.3125,
          lng: 30.6789,
          isHidden: true,
        },
        catchDetails: {
          species: 'щука',
          weight: 3.8,
          length: 72,
          method: 'твічинг',
          bait: 'воблер Orbit 110SP',
        },
        tags: ['щука', 'твічинг', 'воблер', 'спінінг'],
        likesCount: 22,
        commentsCount: 4,
        createdAt: daysAgo(3),
        updatedAt: daysAgo(3),
      },
      // 14. 3.5 days ago (grass carp, text + 2 images)
      {
        author: andriy._id,
        text: 'Білий амур дав справжній бій біля самого підсака! Спрацював поп-ап ананас.',
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
          'https://images.unsplash.com/photo-1529230117010-b6c436154f25?w=800',
        ],
        location: {
          name: 'Спортивна водойма Ульяники',
          lat: 49.9412,
          lng: 30.9914,
          isHidden: false,
        },
        catchDetails: {
          species: 'білий амур',
          weight: 11.6,
          length: 89,
          method: 'карпфішинг',
          bait: 'pop-up ананас 14мм',
        },
        tags: ['амур', 'карпфішинг', 'трофей'],
        likesCount: 37,
        commentsCount: 11,
        createdAt: hoursAgo(84),
        updatedAt: hoursAgo(84),
      },
      // 15. 4 days ago (text only, tackle review)
      {
        author: admin._id,
        text: 'Огляд нового шнура #0.8 PE після сезону активної експлуатації на черепашці та корчах. Тримає вузол відмінно, виліт супер.',
        images: [],
        tags: ['спорядження', 'огляд', 'спінінг', 'шнур'],
        likesCount: 19,
        commentsCount: 13,
        createdAt: daysAgo(4),
        updatedAt: daysAgo(4),
      },
      // 16. 4.5 days ago (crucian carp on float)
      {
        author: maksym._id,
        text: 'Класична ранкова рибалка з поплавковою вудкою на карася. Тиша, туман над водою і впевнені підйоми поплавка.',
        images: [
          'https://images.unsplash.com/photo-1498654200943-1088dd4438ae?w=800',
        ],
        location: {
          name: 'Ставок у селі Трипілля',
          lat: 50.1164,
          lng: 30.7689,
          isHidden: false,
        },
        catchDetails: {
          species: 'карась',
          weight: 0.55,
          length: 28,
          method: 'поплавок',
          bait: 'хліб з часником',
        },
        tags: ['карась', 'поплавок', 'ранок'],
        likesCount: 14,
        commentsCount: 3,
        createdAt: hoursAgo(108),
        updatedAt: hoursAgo(108),
      },
      // 17. 5 days ago (asp on Dnipro, hidden spot)
      {
        author: taras._id,
        text: 'Білизна (жерех) била малька на дальній дистанції. Довелося ставити важкий тейл-спінер для закиду на 70+ метрів.',
        images: [
          'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=800',
        ],
        location: {
          name: 'Дніпро, перекат нижче дамби',
          lat: 50.5881,
          lng: 30.5021,
          isHidden: true,
        },
        catchDetails: {
          species: 'жерех',
          weight: 2.9,
          length: 61,
          method: 'спінінг',
          bait: 'тейл-спінер 21г',
        },
        tags: ['жерех', 'спінінг', 'дніпро'],
        likesCount: 27,
        commentsCount: 6,
        createdAt: daysAgo(5),
        updatedAt: daysAgo(5),
      },
      // 18. 6 days ago (fly fishing grayling, hidden location)
      {
        author: olena._id,
        text: 'Осінній нахлист на суху мушку. Вода прозора як скло, підкрадатися доводиться максимально обережно.',
        images: [
          'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800',
          'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
        ],
        location: {
          name: 'Річка Стрий, верхівʼя',
          lat: 48.8912,
          lng: 23.3412,
          isHidden: true,
        },
        catchDetails: {
          species: 'форель',
          weight: 0.7,
          length: 36,
          method: 'нахлист',
          bait: 'суха мушка Caddis #14',
        },
        tags: ['нахлист', 'форель', 'карпати'],
        likesCount: 31,
        commentsCount: 8,
        createdAt: daysAgo(6),
        updatedAt: daysAgo(6),
      },
      // 19. 6.5 days ago (only image, gear preparation)
      {
        author: andriy._id,
        text: '',
        images: [
          'https://images.unsplash.com/photo-1542332213-31f87348057f?w=800',
        ],
        tags: ['карпфішинг', 'спорядження', 'бойли'],
        likesCount: 11,
        commentsCount: 1,
        createdAt: hoursAgo(156),
        updatedAt: hoursAgo(156),
      },
      // 20. 7 days ago (zander night wobbler)
      {
        author: admin._id,
        text: 'Нічний судак на мілководні воблери-мінноу вздовж камʼянистої гряди. Дуже повільна рівномірна проводка.',
        images: [
          'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800',
        ],
        location: {
          name: 'Набережна Дніпра, Київ',
          lat: 50.4648,
          lng: 30.5238,
          isHidden: false,
        },
        catchDetails: {
          species: 'судак',
          weight: 2.4,
          length: 58,
          method: 'спінінг',
          bait: 'воблер 90F',
        },
        tags: ['судак', 'нічнарибалка', 'воблер', 'київ'],
        likesCount: 24,
        commentsCount: 9,
        createdAt: daysAgo(7),
        updatedAt: daysAgo(7),
      },
      // 21. 8 days ago (big mirror carp, high likes but older so decayed score)
      {
        author: andriy._id,
        text: 'Дзеркальний красень минулого тижня! Новий особистий рекорд цього сезону.',
        images: [
          'https://images.unsplash.com/photo-1504472478235-9bc48ba4d60f?w=800',
          'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800',
        ],
        location: {
          name: 'Озеро Прилбичі',
          lat: 49.9694,
          lng: 23.4756,
          isHidden: false,
        },
        catchDetails: {
          species: 'короп',
          weight: 18.9,
          length: 95,
          method: 'карпфішинг',
          bait: 'сніговик тигровий горіх',
        },
        tags: ['короп', 'трофей', 'карпфішинг', 'прилбичі'],
        likesCount: 49,
        commentsCount: 17,
        createdAt: daysAgo(8),
        updatedAt: daysAgo(8),
      },
      // 22. 8.5 days ago (text only, weather & pressure note)
      {
        author: taras._id,
        text: 'Помітив цікаву закономірність: коли атмосферний тиск падає перед фронтом, щука активізується буквально на 40 хвилин перед заходом сонця.',
        images: [],
        tags: ['щука', 'спостереження', 'погода'],
        likesCount: 16,
        commentsCount: 10,
        createdAt: hoursAgo(204),
        updatedAt: hoursAgo(204),
      },
      // 23. 9 days ago (tench in lily pads, hidden spot)
      {
        author: maksym._id,
        text: 'Неймовірно красивий зелено-золотий лин! Клюнув на хробака біля самого очерету.',
        images: [
          'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800',
        ],
        location: {
          name: 'Торфʼяні карʼєри, Чернігівщина',
          lat: 51.3124,
          lng: 31.1456,
          isHidden: true,
        },
        catchDetails: {
          species: 'лин',
          weight: 1.1,
          length: 38,
          method: 'поплавок',
          bait: 'гнойовий хробак',
        },
        tags: ['лин', 'поплавок', 'ліщина'],
        likesCount: 28,
        commentsCount: 5,
        createdAt: daysAgo(9),
        updatedAt: daysAgo(9),
      },
      // 24. 10 days ago (perch drop-shot)
      {
        author: admin._id,
        text: 'Тестував монтаж дроп-шот у коряжнику. Кількість зачепів мінімальна, а горбачі оцінили подачу приманки на одному місці.',
        images: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
        ],
        location: {
          name: 'Кременчуцьке водосховище',
          lat: 49.2764,
          lng: 32.6231,
          isHidden: false,
        },
        catchDetails: {
          species: 'окунь',
          weight: 0.92,
          length: 37,
          method: 'дроп-шот',
          bait: 'рачок 2.5"',
        },
        tags: ['окунь', 'дропшот', 'спінінг'],
        likesCount: 21,
        commentsCount: 4,
        createdAt: daysAgo(10),
        updatedAt: daysAgo(10),
      },
      // 25. 10.5 days ago (only images, mountain river)
      {
        author: olena._id,
        text: '',
        images: [
          'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800',
          'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800',
        ],
        location: {
          name: 'Річка Черемош',
          lat: 48.1642,
          lng: 25.1289,
          isHidden: false,
        },
        tags: ['черемош', 'карпати', 'природа'],
        likesCount: 15,
        commentsCount: 2,
        createdAt: hoursAgo(252),
        updatedAt: hoursAgo(252),
      },
      // 26. 11 days ago (roach on feeder)
      {
        author: maksym._id,
        text: 'Темпова ловля плітки на фідер. Клювання на кожному закиді на падінні кормушки!',
        images: [
          'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=800',
        ],
        location: {
          name: 'Русанівський канал, Київ',
          lat: 50.4398,
          lng: 30.5972,
          isHidden: false,
        },
        catchDetails: {
          species: 'плітка',
          weight: 0.35,
          length: 26,
          method: 'фідер',
          bait: 'пінка + опариш',
        },
        tags: ['плітка', 'фідер', 'київ'],
        likesCount: 9,
        commentsCount: 2,
        createdAt: daysAgo(11),
        updatedAt: daysAgo(11),
      },
      // 27. 12 days ago (pike on spoon, hidden location)
      {
        author: taras._id,
        text: 'Стара добра колебалка іноді переграє найсучасніші японські воблери!',
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800',
        ],
        location: {
          name: 'Стариця Десни',
          lat: 50.8912,
          lng: 30.8234,
          isHidden: true,
        },
        catchDetails: {
          species: 'щука',
          weight: 4.5,
          length: 78,
          method: 'спінінг',
          bait: 'коливалка Атом 18г',
        },
        tags: ['щука', 'спінінг', 'блешня', 'десна'],
        likesCount: 30,
        commentsCount: 7,
        createdAt: daysAgo(12),
        updatedAt: daysAgo(12),
      },
      // 28. 13 days ago (carp flat method feeder)
      {
        author: andriy._id,
        text: 'Коротка денна сесія з флет-фідером. Швидкий пошук риби без тривалого загодовування точки.',
        images: [
          'https://images.unsplash.com/photo-1529230117010-b6c436154f25?w=800',
        ],
        location: {
          name: 'Озеро Трофейне, Личанка',
          lat: 50.4152,
          lng: 30.1084,
          isHidden: false,
        },
        catchDetails: {
          species: 'короп',
          weight: 6.8,
          length: 67,
          method: 'флет-фідер',
          bait: 'вафтерс криль 10мм',
        },
        tags: ['короп', 'флетфідер', 'фідер'],
        likesCount: 20,
        commentsCount: 5,
        createdAt: daysAgo(13),
        updatedAt: daysAgo(13),
      },
      // 29. 13.5 days ago (text only, conservation call)
      {
        author: olena._id,
        text: 'Нагадування всім колегам по захопленню: забирайте з берега своє і трохи чужого сміття. Чисті береги — це наше спільне майбутнє!',
        images: [],
        tags: ['екологія', 'чистийберег', 'спільнота'],
        likesCount: 45,
        commentsCount: 16,
        createdAt: hoursAgo(324),
        updatedAt: hoursAgo(324),
      },
      // 30. 14 days ago (catfish on jig by accident)
      {
        author: admin._id,
        text: 'Ловив судака на лайтовий джиг до 18 грамів, а сів вусатий господар ями! Адреналіну вистачило на місяць вперед.',
        images: [
          'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800',
        ],
        location: {
          name: 'Дніпро, Українка',
          lat: 50.1419,
          lng: 30.7412,
          isHidden: false,
        },
        catchDetails: {
          species: 'сом',
          weight: 9.3,
          length: 108,
          method: 'джиг',
          bait: 'віброхвіст 4"',
        },
        tags: ['сом', 'джиг', 'спінінг', 'дніпро', 'трофей'],
        likesCount: 38,
        commentsCount: 12,
        createdAt: daysAgo(14),
        updatedAt: daysAgo(14),
      },
    ];

    const createdPosts = await postModel.insertMany(samplePosts);

    // Update postsCount on each seeded user
    const postCountByAuthor = new Map<string, number>();
    for (const post of createdPosts) {
      const key = post.author.toString();
      postCountByAuthor.set(key, (postCountByAuthor.get(key) ?? 0) + 1);
    }

    for (const [authorId, count] of postCountByAuthor.entries()) {
      await userModel
        .findByIdAndUpdate(authorId, { $set: { postsCount: count } })
        .exec();
    }

    // Create/sync Tag documents so /api/tags/popular and /api/tags/search work out of the box
    const tagCountByTag = new Map<string, number>();
    for (const post of createdPosts) {
      for (const tag of new Set(post.tags ?? [])) {
        tagCountByTag.set(tag, (tagCountByTag.get(tag) ?? 0) + 1);
      }
    }

    if (tagCountByTag.size > 0) {
      await tagModel.bulkWrite(
        Array.from(tagCountByTag.entries()).map(([name, count]) => ({
          updateOne: {
            filter: { name },
            update: { $inc: { postsCount: count } },
            upsert: true,
          },
        })),
      );
    }

    // Create sample Like documents so likedByMe works for seeded users
    const likesToInsert: { userId: Types.ObjectId; postId: Types.ObjectId }[] =
      [];
    for (let i = 0; i < createdPosts.length; i++) {
      const post = createdPosts[i];
      if (post.likesCount > 0) {
        for (let u = 0; u < createdUsers.length; u++) {
          if ((i + u) % 2 === 0 && likesToInsert.length < 100) {
            likesToInsert.push({
              userId: createdUsers[u]._id,
              postId: post._id,
            });
          }
        }
      }
    }

    if (likesToInsert.length > 0) {
      await likeModel.insertMany(likesToInsert);
    }

    // Create sample Follow relationships and sync followersCount / followingCount
    const followPairs: [typeof admin, typeof admin][] = [
      [admin, taras],
      [admin, andriy],
      [admin, olena],
      [taras, admin],
      [taras, andriy],
      [taras, olena],
      [andriy, taras],
      [andriy, olena],
      [olena, taras],
      [olena, andriy],
      [olena, maksym],
      [maksym, admin],
      [maksym, taras],
      [maksym, andriy],
      [maksym, olena],
    ];

    const followsToInsert = followPairs.map(([follower, following], index) => ({
      follower: follower._id,
      following: following._id,
      createdAt: daysAgo(15 - index),
    }));

    await followModel.insertMany(followsToInsert);

    const followersCountByUser = new Map<string, number>();
    const followingCountByUser = new Map<string, number>();
    for (const follow of followsToInsert) {
      const followerId = follow.follower.toString();
      const followingId = follow.following.toString();
      followingCountByUser.set(
        followerId,
        (followingCountByUser.get(followerId) ?? 0) + 1,
      );
      followersCountByUser.set(
        followingId,
        (followersCountByUser.get(followingId) ?? 0) + 1,
      );
    }

    await Promise.all(
      createdUsers.map((user) => {
        const uid = user._id.toString();
        return userModel
          .findByIdAndUpdate(user._id, {
            $set: {
              followersCount: followersCountByUser.get(uid) ?? 0,
              followingCount: followingCountByUser.get(uid) ?? 0,
            },
          })
          .exec();
      }),
    );

    // Create sample Bookmark documents so bookmarkedByMe works for seeded users
    const bookmarksToInsert = [
      { userId: maksym._id, postId: createdPosts[0]._id },
      { userId: maksym._id, postId: createdPosts[1]._id },
      { userId: maksym._id, postId: createdPosts[3]._id },
      { userId: taras._id, postId: createdPosts[1]._id },
      { userId: taras._id, postId: createdPosts[4]._id },
      { userId: andriy._id, postId: createdPosts[0]._id },
      { userId: olena._id, postId: createdPosts[0]._id },
      { userId: admin._id, postId: createdPosts[3]._id },
    ];

    await bookmarkModel.insertMany(bookmarksToInsert);

    // Create sample nested comments (depths 0..3) and comment likes
    // Post 0: Taras's 7.4kg trophy pike (full 4-level tree: depth 0 -> 1 -> 2 -> 3 + extra threads)
    const p0 = createdPosts[0];
    const p1 = createdPosts[1];
    const p2 = createdPosts[2];
    const p3 = createdPosts[3];
    const p4 = createdPosts[4];
    const p7 = createdPosts[7];

    const rootCommentsData = [
      // Post 0 roots
      {
        post: p0._id,
        author: andriy._id,
        parentId: null,
        text: 'Оце справжній крокодил! На якій проводці взяла — класична сходинка чи рівномірка над дном?',
        depth: 0,
        likesCount: 0,
        createdAt: minutesAgo(55),
        updatedAt: minutesAgo(55),
      },
      {
        post: p0._id,
        author: olena._id,
        parentId: null,
        text: 'Неймовірний трофей, вітаю! Осіння щука зараз у найкращій формі.',
        depth: 0,
        likesCount: 0,
        createdAt: minutesAgo(40),
        updatedAt: minutesAgo(40),
      },
      // Post 1 roots (Andriy's 14.2kg carp)
      {
        post: p1._id,
        author: taras._id,
        parentId: null,
        text: 'Потужний лускатий! Скільки часу годували точку перед покльовкою?',
        depth: 0,
        likesCount: 0,
        createdAt: minutesAgo(110),
        updatedAt: minutesAgo(110),
      },
      // Post 2 roots (Maksym asking for budget river feeder advice)
      {
        post: p2._id,
        author: admin._id,
        parentId: null,
        text: 'Для Десни та Дніпра раджу дивитися вудилища довжиною 3.9 м у тесті до 120–130 г зі швидким строєм, щоб бланк не провалювався на течії.',
        depth: 0,
        likesCount: 0,
        createdAt: minutesAgo(170),
        updatedAt: minutesAgo(170),
      },
      {
        post: p2._id,
        author: andriy._id,
        parentId: null,
        text: 'І обовʼязково зверни увагу на розмір кілець на квівертипах, бо навесні та восени по річці несе багато трави й пуху.',
        depth: 0,
        likesCount: 0,
        createdAt: minutesAgo(150),
        updatedAt: minutesAgo(150),
      },
      // Post 3 roots (Olena's Carpathian trout)
      {
        post: p3._id,
        author: maksym._id,
        parentId: null,
        text: 'Які ж красиві кольори у дикої струмкової форелі! Респект за принцип «впіймав — відпусти».',
        depth: 0,
        likesCount: 0,
        createdAt: hoursAgo(3.5),
        updatedAt: hoursAgo(3.5),
      },
      // Post 4 roots (Admin's zander)
      {
        post: p4._id,
        author: taras._id,
        parentId: null,
        text: 'Мандула по холодній воді поза конкуренцією. Яка вага чебурашки працювала на тій бровці?',
        depth: 0,
        likesCount: 0,
        createdAt: hoursAgo(5.5),
        updatedAt: hoursAgo(5.5),
      },
      // Post 7 roots (Andriy's 21.5kg catfish)
      {
        post: p7._id,
        author: admin._id,
        parentId: null,
        text: '21.5 кг з берега вночі — це серйозне випробування для снастей і спини! Який діаметр повідця стояв?',
        depth: 0,
        likesCount: 0,
        createdAt: hoursAgo(17),
        updatedAt: hoursAgo(17),
      },
    ];

    // Add 1 root comment to other posts (except post index 8 which tests 0 score)
    const generalComments = [
      'Чудовий звіт і атмосферні фото! НХНЛ на наступних виїздах!',
      'Красота! Такі виїзди запамʼятовуються надовго.',
      'Класний результат, дякую що ділитесь досвідом та деталями снастей!',
    ];
    for (let i = 5; i < createdPosts.length; i++) {
      if (i === 7 || i === 8) continue;
      const post = createdPosts[i];
      const commenter = createdUsers[(i + 1) % createdUsers.length]._id.equals(
        post.author,
      )
        ? createdUsers[(i + 2) % createdUsers.length]
        : createdUsers[(i + 1) % createdUsers.length];

      rootCommentsData.push({
        post: post._id,
        author: commenter._id,
        parentId: null,
        text: generalComments[i % generalComments.length],
        depth: 0,
        likesCount: 0,
        createdAt: new Date(post.createdAt.getTime() + 20 * 60 * 1000),
        updatedAt: new Date(post.createdAt.getTime() + 20 * 60 * 1000),
      });
    }

    const insertedRoots = await commentModel.insertMany(rootCommentsData);

    // Depth 1 replies
    const depth1Data = [
      // Reply to Post 0 root 0 (Taras answers Andriy)
      {
        post: p0._id,
        author: taras._id,
        parentId: insertedRoots[0]._id,
        text: 'Взяла на повільній сходинці з зависанням приманки до 4 секунд. Удар був на самому падінні!',
        depth: 1,
        likesCount: 0,
        createdAt: minutesAgo(50),
        updatedAt: minutesAgo(50),
      },
      // Reply to Post 0 root 1 (Taras thanks Olena)
      {
        post: p0._id,
        author: taras._id,
        parentId: insertedRoots[1]._id,
        text: 'Дякую, Олено! Так, свічку біля човна видала таку, що серце ледь не зупинилося.',
        depth: 1,
        likesCount: 0,
        createdAt: minutesAgo(35),
        updatedAt: minutesAgo(35),
      },
      // Reply to Post 1 root 2 (Andriy answers Taras)
      {
        post: p1._id,
        author: andriy._id,
        parentId: insertedRoots[2]._id,
        text: 'Перша доба пройшла в повній тиші, а на другу ніч після догодовування різаними бойлами підійшло стадо.',
        depth: 1,
        likesCount: 0,
        createdAt: minutesAgo(95),
        updatedAt: minutesAgo(95),
      },
      // Reply to Post 2 root 3 (Maksym asks Admin)
      {
        post: p2._id,
        author: maksym._id,
        parentId: insertedRoots[3]._id,
        text: 'Дякую! А яку котушку краще підібрати під такий бланк — 5000 чи вже повноцінний 6000 розмір?',
        depth: 1,
        likesCount: 0,
        createdAt: minutesAgo(160),
        updatedAt: minutesAgo(160),
      },
      // Reply to Post 3 root 5 (Olena answers Maksym)
      {
        post: p3._id,
        author: olena._id,
        parentId: insertedRoots[5]._id,
        text: 'Обовʼязково використовую лише безбороді одинарні гачки та силіконовий підсак, щоб риба не травмувалася.',
        depth: 1,
        likesCount: 0,
        createdAt: hoursAgo(3.2),
        updatedAt: hoursAgo(3.2),
      },
      // Reply to Post 4 root 6 (Admin answers Taras)
      {
        post: p4._id,
        author: admin._id,
        parentId: insertedRoots[6]._id,
        text: 'Ставив 26 грамів, бо течію якраз дали досить сильну під вечір.',
        depth: 1,
        likesCount: 0,
        createdAt: hoursAgo(5.2),
        updatedAt: hoursAgo(5.2),
      },
    ];

    const insertedDepth1 = await commentModel.insertMany(depth1Data);

    // Depth 2 replies
    const depth2Data = [
      // Reply to Post 0 depth 1 (Maksym asks Taras about leader)
      {
        post: p0._id,
        author: maksym._id,
        parentId: insertedDepth1[0]._id,
        text: 'А який повідець ставите на таку трофейну рибу — титан, струну чи товстий флюорокарбон?',
        depth: 2,
        likesCount: 0,
        createdAt: minutesAgo(45),
        updatedAt: minutesAgo(45),
      },
      // Reply to Post 2 depth 1 (Admin answers Maksym about reel size)
      {
        post: p2._id,
        author: admin._id,
        parentId: insertedDepth1[3]._id,
        text: 'Бери 5000 або 5500 з низькопрофільною шпулею та передаткою в районі 4.6:1–4.9:1, щоб тягати кормушки 90–100 г без перевантаження механізму.',
        depth: 2,
        likesCount: 0,
        createdAt: minutesAgo(145),
        updatedAt: minutesAgo(145),
      },
    ];

    const insertedDepth2 = await commentModel.insertMany(depth2Data);

    // Depth 3 replies (max depth = 3)
    const depth3Data = [
      // Reply to Post 0 depth 2 (Taras answers Maksym at max depth 3)
      {
        post: p0._id,
        author: taras._id,
        parentId: insertedDepth2[0]._id,
        text: 'На джиг ставлю перевірену скрутку зі струни 0.4 мм довжиною 25 см — ще жодного разу не підводила на щучих зубах!',
        depth: 3,
        likesCount: 0,
        createdAt: minutesAgo(30),
        updatedAt: minutesAgo(30),
      },
      // Reply to Post 2 depth 2 (Maksym thanks Admin at max depth 3)
      {
        post: p2._id,
        author: maksym._id,
        parentId: insertedDepth2[1]._id,
        text: 'Супер, все записав! Цими вихідними поїду на Десну випробовувати комплект.',
        depth: 3,
        likesCount: 0,
        createdAt: minutesAgo(130),
        updatedAt: minutesAgo(130),
      },
    ];

    const insertedDepth3 = await commentModel.insertMany(depth3Data);

    const allSeededComments = [
      ...insertedRoots,
      ...insertedDepth1,
      ...insertedDepth2,
      ...insertedDepth3,
    ];

    // Create sample CommentLike documents and sync likesCount on comments
    const commentLikesToInsert: {
      userId: Types.ObjectId;
      commentId: Types.ObjectId;
    }[] = [];
    const likeCountsByComment = new Map<string, number>();

    for (let i = 0; i < allSeededComments.length; i++) {
      const comment = allSeededComments[i];
      for (let u = 0; u < createdUsers.length; u++) {
        const user = createdUsers[u];
        // Don't self-like every comment; spread likes deterministically
        if (!user._id.equals(comment.author) && (i + u) % 2 === 0) {
          commentLikesToInsert.push({
            userId: user._id,
            commentId: comment._id,
          });
          const cid = comment._id.toString();
          likeCountsByComment.set(cid, (likeCountsByComment.get(cid) ?? 0) + 1);
        }
      }
    }

    if (commentLikesToInsert.length > 0) {
      await commentLikeModel.insertMany(commentLikesToInsert);
    }

    await Promise.all(
      Array.from(likeCountsByComment.entries()).map(([commentId, count]) =>
        commentModel
          .findByIdAndUpdate(commentId, { $set: { likesCount: count } })
          .exec(),
      ),
    );

    // Sync commentsCount on all seeded posts with actual seeded comments count
    const commentCountByPost = new Map<string, number>();
    for (const comment of allSeededComments) {
      const pid = comment.post.toString();
      commentCountByPost.set(pid, (commentCountByPost.get(pid) ?? 0) + 1);
    }

    await Promise.all(
      createdPosts.map((post) => {
        const actualCount = commentCountByPost.get(post._id.toString()) ?? 0;
        return postModel
          .findByIdAndUpdate(post._id, {
            $set: { commentsCount: actualCount },
          })
          .exec();
      }),
    );

    console.log(
      `Seeded ${createdUsers.length} users, ${createdPosts.length} posts, ${tagCountByTag.size} tags, ${likesToInsert.length} post likes, ${bookmarksToInsert.length} bookmarks, ${followsToInsert.length} follows, ${allSeededComments.length} comments, and ${commentLikesToInsert.length} comment likes (Password: ${SEED_PASSWORD}).`,
    );
  } finally {
    await app.close();
  }
}

void bootstrap();
