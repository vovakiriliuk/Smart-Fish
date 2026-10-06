import { Prop, Schema } from '@nestjs/mongoose';

@Schema({ _id: false })
export class Location {
  @Prop()
  name?: string;

  @Prop()
  lat?: number;

  @Prop()
  lng?: number;

  @Prop({ default: false })
  isHidden?: boolean;
}
