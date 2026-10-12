import { Module } from "@nestjs/common";
import { Like, LikeSchema } from "./schemas/like.schema";
import { MongooseModule } from "@nestjs/mongoose";
import { LikeService } from "./like.service";
import { LikeController } from "./like.controller";

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Like.name, schema: LikeSchema }])
    ],
    controllers: [LikeController],
    providers: [LikeService],
    exports: [LikeService]
})

export class LikeModule {}
